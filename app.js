App({
  globalData: {
    socket: null,
    currentRoomId: null,
    audioContext: null,
    isPlaying: false,
    serverUrl: 'wss://106.53.132.155:3000'
  },

  onLaunch() {
    console.log('抖音小程序启动');
    
    // 初始化音频上下文
    this.globalData.audioContext = tt.createInnerAudioContext();
    this.setupAudioListeners();
  },

  setupAudioListeners() {
    const audio = this.globalData.audioContext;
    
    audio.onPlay(() => {
      console.log('音频播放');
      this.globalData.isPlaying = true;
      this.syncPlay();
    });
    
    audio.onPause(() => {
      console.log('音频暂停');
      this.globalData.isPlaying = false;
      this.syncPause();
    });
    
    audio.onEnded(() => {
      console.log('音频结束');
      this.globalData.isPlaying = false;
    });
    
    audio.onError((err) => {
      console.error('音频错误:', err);
      tt.showToast({
        title: '音频播放失败',
        icon: 'none'
      });
    });
  },

  // 同步播放
  syncPlay() {
    const { socket, currentRoomId, audioContext } = this.globalData;
    if (socket && currentRoomId) {
      socket.send({
        data: JSON.stringify({
          event: 'sync-play',
          roomId: currentRoomId,
          currentTime: audioContext.currentTime
        })
      });
    }
  },

  // 同步暂停
  syncPause() {
    const { socket, currentRoomId, audioContext } = this.globalData;
    if (socket && currentRoomId) {
      socket.send({
        data: JSON.stringify({
          event: 'sync-pause',
          roomId: currentRoomId,
          currentTime: audioContext.currentTime
        })
      });
    }
  },

  // 连接 WebSocket
  connectSocket() {
    const { serverUrl } = this.globalData;
    
    const socket = tt.connectSocket({
      url: serverUrl
    });
    
    socket.onOpen(() => {
      console.log('WebSocket 连接成功');
    });
    
    socket.onMessage((res) => {
      try {
        const data = JSON.parse(res.data);
        this.handleSocketMessage(data);
      } catch (e) {
        console.error('消息解析失败:', e);
      }
    });
    
    socket.onError((err) => {
      console.error('WebSocket 错误:', err);
    });
    
    socket.onClose(() => {
      console.log('WebSocket 关闭');
    });
    
    this.globalData.socket = socket;
  },

  // 处理 Socket 消息
  handleSocketMessage(data) {
    const { audioContext } = this.globalData;
    
    switch(data.event) {
      case 'play':
        audioContext.seek(data.currentTime);
        audioContext.play();
        break;
      case 'pause':
        audioContext.seek(data.currentTime);
        audioContext.pause();
        break;
      case 'seek':
        audioContext.seek(data.currentTime);
        break;
      case 'audio-changed':
        audioContext.src = data.audioUrl;
        break;
    }
  }
});
