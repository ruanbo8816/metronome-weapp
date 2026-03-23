// index.js
const app = getApp();
const mid1 = wx.createInnerAudioContext();
const mid2 = wx.createInnerAudioContext();
const overmusic = wx.createInnerAudioContext();
overmusic.src = "/pages/index/over.mp3"
Page({
  data: {
    showbox: 1, //动画框
    jishi: 3,
    finish: false,
    helpvideo: false,    
    showtoast: false,
    overtime: '00:00',    
    timelist: [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 90, 100, 120, 150, 180,210,240],
    timeindex: 6,
    countdown:0,
    beatlist: ["2/4", "3/4", "4/4", ],
    beatindex: 0,
    BPM: 180,
    BPMindex: 12,
    BPMlist: [60, 70, 80, 90, 100, 110, 120,130,140,150,160,170,180,190,200,210,220],
    runstart: true,
    runclass: 'runman',
    ScreenLight: 50,
    intervalId: null,
    intervalmonk: null,
    musicindex: 0,
    steppause:false,
    mask: false,
    musictitle: ["敲木鱼", "脚步声", "踢鼓声", "拳击声", "响指", "电子鼓声", "人声报数", "小狗叫", "安卡拉琴声"],
     musiclist: [{
      title: "敲木鱼",
        music1: "/pages/index/muyu1.mp3",
        music2: "/pages/index/muyu2.mp3",
      },
      {
        title: "脚步声",
        music1: "/pages/index/jb1.mp3",
        music2: "/pages/index/jb2.mp3"
      },
      {
        title: "踢鼓声",
        music1: "/pages/index/tigu1.mp3",
        music2: "/pages/index/tigu2.mp3"
      },
      {
        title: "拳击声",
        music1: "/pages/index/quanji1.mp3",
        music2: "/pages/index/quanji2.mp3"
      },
      {
        title: "响指",
        music1: "/pages/index/xiangzhi1.mp3",
        music2: "/pages/index/xiangzhi2.mp3"
      }, 
      {
        title: "电子鼓声",
        music1: "/pages/index/gu1.mp3",
        music2: "/pages/index/gu2.mp3"
      },
      {
        title: "人声报数",
        music1: "/pages/index/one.mp3",
        music2: "/pages/index/two.mp3"
      },
      {
        title: "小狗叫",
        music1: "/pages/index/dog2.mp3",
        music2: "/pages/index/dog4.mp3"
      },
      {
        title: "安卡拉琴声",
        music1: "/pages/index/akl1.mp3",
        music2: "/pages/index/akl2.mp3"
      },
    ],
  },
  // 事件处理函数
  // 帮助文档
  helpitem () {
    this.setData({
      helpvideo: true,
    })
  },
  helpitemoff () {
    this.setData({
      helpvideo: false,
    })
  },
  // 缓存设置
  saveset () {
    const myset = [this.data.timeindex, this.data.BPM, this.data.musicindex, this.data.beatindex]
    wx.setStorageSync("myset", myset);
    const that = this
    that.setData({
      showtoast: true
    })
    const showtoastID = setInterval(()=>{
      that.setData({
        showtoast: false
      })
    },1000)
  },
  getset () {
    const getmyset = wx.getStorageSync("myset")
    if (getmyset) {
      this.setData({
        timeindex: getmyset[0],
        BPM: getmyset[1],
        musicindex: getmyset[2],
        beatindex:  getmyset[3],
      })
    }
  },
  // 时间选择
  bindTimeChange: function (e) {
    console.log(e.detail.value)
    this.setData({
      timeindex: e.detail.value
    })
  },
  // 声音选择
  musicChange: function (e) {
    console.log(e.detail.value)
    this.setData({
      musicindex: e.detail.value
    })
  },
  // 节拍选择
  beatChange: function (e) {
    console.log('beat:' + e.detail.value)
    this.setData({
      beatindex: e.detail.value
    })
  },
  // BPM频次输入
  bindBPMChange: function (e) {
    const BPMval = this.data.BPMlist[e.detail.value]
    console.log("BPM:" + BPMval)
    this.setData({
      BPM:BPMval,
      BPMindex: e.detail.value
    })
  },
  BPMInput: function (e) {
    this.setData({
      BPMindex: e.detail.value
    })
    // 滑块移动重置
    clearInterval(this.data.intervalmonk);
    this.monk();
  },
  // 倒计时
  daojs() {
    this.setData({
      showbox: 4,
    });
    let daoj = 3;
    const thisb = this;
    const daojishi = setInterval(function () {
      daoj--;
      if (daoj == 0) {
        clearInterval(daojishi);
        thisb.starrun();
      } else {
        thisb.setData({
          jishi: daoj,
        });
      }
    }, 1000);
  },
  musicelect() {
    mid1.src = this.data.musiclist[this.data.musicindex].music1
    mid2.src = this.data.musiclist[this.data.musicindex].music2
  },
  // 开始
  starrun: async function () {
    this.setData({
      showbox: 2,
    });
    this.musicelect();
    // this.downloadmusic(this.data.musiclist[this.data.musicindex].music1, this.data.musiclist[this.data.musicindex].music2)
    this.downTime();
    this.monk();
  },
  // 继续
  step0() {
    this.setData({
      overtime: "00:00",
      jishi: 3,
      showbox: 1,
    })
  },
  // 倒计时显示
  downTime() {
    clearInterval(this.data.intervalId);
    let targetTime = 0;
    if (this.data.steppause == 0) {
      targetTime = new Date().getTime() + this.data.timelist[this.data.timeindex] * 60 * 1000;
    } else {
      targetTime = new Date().getTime() + this.data.countdown;
    }
    const that = this;
    
    function updateCountdown() {
      const currentTime = new Date().getTime();
      const timeLeft = targetTime - currentTime;
      if (timeLeft >= 0) {
        const hours = Math.floor((timeLeft / 1000 / 60 / 60) % 60);
        const minutes = Math.floor((timeLeft / 1000 / 60) % 60);
        const seconds = Math.floor((timeLeft / 1000) % 60);
        // 格式化显示
        that.setData({
          countdown: timeLeft,
          overtime: (hours < 10 ? '0' : '') + hours + ":" + (minutes < 10 ? '0' : '') + minutes + ":" + (seconds < 10 ? '0' : '') + seconds
        })
      } else {
        clearInterval(that.data.intervalId);
        overmusic.play();
        that.setData({
          overtime: "00:00",
          finish: true,
          showbox: 3,
        })
      }
    }
    updateCountdown();
    // 设置间隔ID 1秒
    this.data.intervalId = setInterval(updateCountdown, 1000);
  },
  // 节拍动作
  monk() {
    const minplay1 = () => {
      mid1.stop()
      mid2.stop()
      mid1.play()
    }
    const minplay2 = () => {
      mid1.stop()
      mid2.stop()
      mid2.play()
    }
    let js = 0;
    let ys = 2;
    const this2 = this;
    const bt = +this2.data.beatindex + 2;
    const bpmtime = 60 / this.data.BPM * 1000;
    this.data.intervalmonk = setInterval(function () {
      if (this2.data.overtime === "00:00") {
        clearInterval(this2.data.intervalmonk);
      } else {
        if (ys === 2) {
          minplay1()
        } else {
          minplay2()
        }
        if (ys <= bt) {
          ys = ys + 1
        } else {
          ys = 2
        }
        if (js === 0) {
          this2.setData({
            runstart: true
          })
          js = 1
        } else {
          this2.setData({
            runstart: false
          })
          js = 0
        }
      }
    }, bpmtime);
  },
  // 切换图像
  runimgman() {
    this.setData({
      runclass: "runman",
    });
  },
  runimgcat() {
    this.setData({
      runclass: "runcat",
    });
  },
  runimgboxing() {
    this.setData({
      runclass: "runboxing",
    });
  },
  runimgwumen() {
    this.setData({
      runclass: "runwumen",     
    });
  },
  runimgwater() {
    this.setData({
      runclass: "runwater",
    });
  },
  runimgdog() {
    this.setData({
      runclass: "rundog",
    });
  },
  musicjump() {
    let mindex = +this.data.musicindex;     
    if (this.data.musicindex < (this.data.musictitle.length -1) ) {
      mindex = mindex + 1;
    }else {
      mindex = 0; 
    }
    this.setData({
      musicindex: mindex,
    });
    this.musicelect();
  },
  // 暂停
  steppause() {
    this.setData({
      steppause: 1,
    });
    clearInterval(this.data.intervalId);
    clearInterval(this.data.intervalmonk);
  },
  // 遮罩
  openmask() {
    this.setData({
      mask: true,
    });
  },
  closemask() {
    this.setData({
      mask: false,
    });
  },
  // 继续
  stepcontinue() {
    this.setData({
      steppause: 2,
    });
    this.downTime();
    this.monk();
  },
  // 停止
  stepstop() {
    this.setData({
      overtime: "00:00",
      steppause:0,
      finish: false,
      jishi: 3,
      showbox: 3,
    });
    clearInterval(this.data.intervalId);
    clearInterval(this.data.intervalmonk);
  },
  // 关闭程序
  step5() {
    clearInterval(this.data.intervalId);
    clearInterval(this.data.intervalmonk);
    wx.exitMiniProgram({
      success: function () {
        console.log("退出成功！");
      }
    })
  },
  // 改变亮度
  changeScreenLight: function (e) {
    var that = this;
    this.setData({
      ScreenLight: e.detail.value
    });
    const val = e.detail.value / 100;
    console.log(val)
    //滑动拉杆获得值
    wx.setScreenBrightness({
      value: val
    })
  },
  // 改变BPM频次
  changeScreenBPM: function (e) {
    const BPMval = this.data.BPMlist.indexOf(e.detail.value)
    console.log(BPMval)
    // var that = this;
    this.setData({
      BPM: e.detail.value,
      BPMindex: BPMval
    });
    const val = e.detail.value / 100;
    clearInterval(this.data.intervalmonk);
    this.monk()
  },
  downloadmusic(url1,url2) {

    wx.downloadFile({
      url: url1,
      success: function(res) {
        if (res.statusCode === 200) {
          var tempFilePath = res.tempFilePath;
          console.log('音频', tempFilePath);
          // 在此处进行音频播放操作
          mid1.src = tempFilePath
        }
      },
      fail: function(res) {
        console.log('下载音频文件失败', res);
      }
    });
    wx.downloadFile({
      url: url2,
      success: function(res) {
        if (res.statusCode === 200) {
          var tempFilePath = res.tempFilePath;
          console.log('音频', tempFilePath);
          // 在此处进行音频播放操作
          mid2.src = tempFilePath
        }
      },
      fail: function(res) {
        console.log('下载音频文件失败', res);
      }
    });
  },
  onLoad() {
    this.getset() 
  },
  // 打开分享
  onShareAppMessage: function () {
    return {
      title:'计时运动节拍器',
      desc:'',
      path:'/pages/index/index',
      imageUrl: '/pages/index/jpq.jpg', // 自定义转发图片
    }
  },
  // 转发朋友圈
  onShareTimeline: function () {
    return {
      title:'计时运动节拍器',
      imageUrl: '/pages/index/jpq.jpg', 
    }
  },
  // 加入收藏
  onAddToFavorites: function () {
    return {
      title:'计时运动节拍器',
      imageUrl: '/pages/index/jpq.jpg', // 自定义转发图片
    }
  },

})