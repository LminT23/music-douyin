const app = getApp();

Page({
  data: {
    roomId: '',
    isJoined: false,
    audioUrl: '',
    currentAudio: null,
    isPlaying: false,
    currentTime: '0:00',
    duration: '0:00',
    progress: 0,
    userCount: 1
  },

  onLoad() {
    // 生成默认房间 ID
    this.generateRoomId();
  },

  onShow() {
    // 检查是否已加入房间
    if (app.globalData.currentRoomId) {
      this.setData({ isJoined: true });
    }
  },

  // 生成房间 ID
  generateRoomId() {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.setData({ roomId });
  },

  // 输入房间 ID
  onRoomIdInput(e) {
    this.setData({ roomId: e.detail.value });
  },

  // 加入房间
  joinRoom() {
    const { roomId } = this.data;
    if (!roomId) {
      tt.showToast({
        title: '请输入房间 ID',
        icon: 'none'
      });
      return;
    }

    // 保存房间 ID
    app.globalData.currentRoomId = roomId;
    
    // 连接 WebSocket
    app.connectSocket();
    
    // 发送加入房间消息
    setTimeout(() => {
      const { socket } = app.globalData;
      if (socket) {
        socket.send({
          data: JSON.stringify({
            event: 'join-room',
            roomId
          })
        });
      }
    }, 500);

    this.setData({ isJoined: true });
    
    tt.showToast({
      title: '已加入房间',
      icon: 'success'
    });
  },

  // 复制房间链接
  copyLink() {
    const { roomId } = this.data;
    const link = `http://106.53.132.155:3000?room=${roomId}`;
    
    tt.setClipboardData({
      data: link,
      success: () => {
        tt.showToast({
          title: '链接已复制',
          icon: 'success'
        });
      }
    });
  },

  // 输入音频 URL
  onUrlInput(e) {
    this.setData({ audioUrl: e.detail.value });
  },

  // 加载音频 URL
  loadAudioUrl() {
    const { audioUrl, roomId } = this.data;
    if (!audioUrl) {
      tt.showToast({
        title: '请输入音频 URL',
        icon: 'none'
      });
      return;
    }

    // 设置音频源
    app.globalData.audioContext.src = audioUrl;
    
    // 同步给其他用户
    const { socket } = app.globalData;
    if (socket) {
      socket.send({
        data: JSON.stringify({
          event: 'set-audio',
          roomId,
          audioUrl,
          audioType: 'url',
          filename: audioUrl
        })
      });
    }

    this.setData({ 
      currentAudio: { name: audioUrl, type: 'url' }
    });

    tt.showToast({
      title: '音频已加载',
      icon: 'success'
    });
  },

  // 选择文件
  chooseFile() {
    tt.chooseImage({
      count: 1,
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.uploadFile(tempFilePath);
      }
    });
  },

  // 上传文件
  uploadFile(filePath) {
    const { roomId } = this.data;
    
    tt.showLoading({
      title: '上传中...'
    });

    tt.uploadFile({
      url: 'http://106.53.132.155:3000/api/upload',
      filePath,
      name: 'audio',
      success: (res) => {
        tt.hideLoading();
        
        try {
          const data = JSON.parse(res.data);
          if (data.success) {
            // 设置音频源
            app.globalData.audioContext.src = data.url;
            
            // 同步给其他用户
            const { socket } = app.globalData;
            if (socket) {
              socket.send({
                data: JSON.stringify({
                  event: 'set-audio',
                  roomId,
                  audioUrl: data.url,
                  audioType: 'upload',
                  filename: data.filename
                })
              });
            }

            this.setData({
              currentAudio: { name: data.filename, type: 'upload' }
            });

            tt.showToast({
              title: '上传成功',
              icon: 'success'
            });
          }
        } catch (e) {
          console.error('解析失败:', e);
        }
      },
      fail: (err) => {
        tt.hideLoading();
        console.error('上传失败:', err);
        tt.showToast({
          title: '上传失败',
          icon: 'none'
        });
      }
    });
  },

  // 播放/暂停
  togglePlay() {
    const { isPlaying } = this.data;
    const audio = app.globalData.audioContext;

    if (isPlaying) {
      audio.pause();
    } else {
      // 如果音频已结束，重置到开头
      if (audio.currentTime >= (audio.duration || 0) - 0.5) {
        audio.seek(0);
      }
      audio.play();
    }
  },

  // 进度拖动
  onSeek(e) {
    const progress = e.detail.value;
    const audio = app.globalData.audioContext;
    const currentTime = (progress / 100) * (audio.duration || 0);
    
    audio.seek(currentTime);
    
    // 同步进度
    const { socket, currentRoomId } = app.globalData;
    if (socket) {
      socket.send({
        data: JSON.stringify({
          event: 'sync-seek',
          roomId: currentRoomId,
          currentTime
        })
      });
    }
  },

  // 格式化时间
  formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
});
