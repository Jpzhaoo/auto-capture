// 防止脚本被多次注入
if (window.screenshotExtensionInjected) {
  console.log('Screenshot extension already injected');
} else {
  window.screenshotExtensionInjected = true;

  // 监听来自popup的消息
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'scrollTo') {
      window.scrollTo(0, request.scrollY);
      // 等待滚动完成和渲染
      setTimeout(() => {
        sendResponse({ success: true });
      }, 100);
      return true;
    }

    if (request.action === 'getPageInfo') {
      const info = getPageDimensions();
      sendResponse({ success: true, info: info });
      return true;
    }

    if (request.action === 'restoreScroll') {
      window.scrollTo(request.scrollX, request.scrollY);
      sendResponse({ success: true });
      return true;
    }
  });
}

// 获取页面尺寸信息
function getPageDimensions() {
  const body = document.body;
  const html = document.documentElement;

  const height = Math.max(
    body.scrollHeight,
    body.offsetHeight,
    html.clientHeight,
    html.scrollHeight,
    html.offsetHeight
  );

  const width = Math.max(
    body.scrollWidth,
    body.offsetWidth,
    html.clientWidth,
    html.scrollWidth,
    html.offsetWidth
  );

  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;
  const devicePixelRatio = window.devicePixelRatio || 1;

  return {
    fullHeight: height,
    fullWidth: width,
    viewportHeight: viewportHeight,
    viewportWidth: viewportWidth,
    scrollX: window.scrollX,
    scrollY: window.scrollY,
    devicePixelRatio: devicePixelRatio
  };
}
