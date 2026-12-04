document.addEventListener('DOMContentLoaded', function() {
  const captureBtn = document.getElementById('captureBtn');
  const statusDiv = document.getElementById('status');
  const progressBar = document.getElementById('progress');
  const progressFill = document.getElementById('progressFill');

  // 截图主函数
  async function startScreenCapture() {
    try {
      // 获取选中的导出格式
      const selectedFormat = document.querySelector('input[name="format"]:checked').value;

      // 禁用按钮
      captureBtn.disabled = true;
      captureBtn.querySelector('.btn-text').textContent = '截图中...';
      statusDiv.textContent = '正在准备截图...';
      statusDiv.className = 'status info';
      progressBar.style.display = 'block';
      progressFill.style.width = '10%';

      // 获取当前活动标签页
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // 注入content script
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
      } catch (e) {
        console.log('Content script may already be injected:', e);
      }

      progressFill.style.width = '20%';
      statusDiv.textContent = '正在获取页面信息...';

      // 获取页面尺寸信息
      const pageInfoResponse = await chrome.tabs.sendMessage(tab.id, { action: 'getPageInfo' });

      if (!pageInfoResponse || !pageInfoResponse.success) {
        throw new Error('无法获取页面信息');
      }

      const pageInfo = pageInfoResponse.info;
      const originalScrollX = pageInfo.scrollX;
      const originalScrollY = pageInfo.scrollY;

      progressFill.style.width = '30%';
      statusDiv.textContent = '正在截取页面...';

      // 计算需要截取多少段
      // 使用稍小的步长来确保截图之间有重叠，避免内容缺失
      const viewportHeight = pageInfo.viewportHeight;
      const fullHeight = pageInfo.fullHeight;

      // 减少10%的重叠以确保不遗漏内容
      const stepHeight = Math.floor(viewportHeight * 0.9);
      const numScreenshots = Math.ceil(fullHeight / stepHeight);

      const screenshots = [];

      // 逐段截图
      for (let i = 0; i < numScreenshots; i++) {
        const scrollY = Math.min(i * stepHeight, fullHeight - viewportHeight);

        // 滚动到指定位置
        await chrome.tabs.sendMessage(tab.id, {
          action: 'scrollTo',
          scrollY: scrollY
        });

        // 等待页面渲染完成
        await sleep(300);

        // 截取当前可见区域
        const screenshot = await chrome.tabs.captureVisibleTab(null, {
          format: 'png'
        });

        screenshots.push({
          dataUrl: screenshot,
          scrollY: scrollY,
          index: i
        });

        // 更新进度
        const progress = 30 + (50 * (i + 1) / numScreenshots);
        progressFill.style.width = progress + '%';
        statusDiv.textContent = `正在截取页面 ${i + 1}/${numScreenshots}...`;

        // 避免超过Chrome的截图API速率限制（每秒最多2次）
        // 每次截图后等待至少600ms
        if (i < numScreenshots - 1) {
          await sleep(600);
        }
      }

      progressFill.style.width = '85%';
      statusDiv.textContent = '正在拼接图片...';

      // 拼接所有截图
      const finalImage = await stitchScreenshots(screenshots, pageInfo, stepHeight);

      progressFill.style.width = '90%';
      statusDiv.textContent = '正在生成文件...';

      // 根据选择的格式生成文件
      let downloadUrl, filename, fileExtension;

      if (selectedFormat === 'pdf') {
        statusDiv.textContent = '正在生成PDF...';
        const pdfResult = await convertToPDF(finalImage, pageInfo);
        downloadUrl = pdfResult.url;
        filename = `screenshot_${new Date().getTime()}.pdf`;
      } else if (selectedFormat === 'jpeg') {
        statusDiv.textContent = '正在转换为JPEG...';
        downloadUrl = await convertToJPEG(finalImage);
        filename = `screenshot_${new Date().getTime()}.jpg`;
      } else {
        // PNG格式（默认）
        downloadUrl = finalImage;
        filename = `screenshot_${new Date().getTime()}.png`;
      }

      progressFill.style.width = '95%';
      statusDiv.textContent = '正在恢复页面位置...';

      // 恢复原始滚动位置
      await chrome.tabs.sendMessage(tab.id, {
        action: 'restoreScroll',
        scrollX: originalScrollX,
        scrollY: originalScrollY
      });

      progressFill.style.width = '100%';
      statusDiv.textContent = `✓ 截图成功！正在下载${selectedFormat.toUpperCase()}...`;
      statusDiv.className = 'status success';

      // 下载文件
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.click();

      // 如果是PDF，需要清理blob URL
      if (selectedFormat === 'pdf') {
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      }

      setTimeout(() => {
        statusDiv.textContent = '✓ 文件已保存！';
        captureBtn.disabled = false;
        captureBtn.querySelector('.btn-text').textContent = '截取整个网页';
        setTimeout(() => {
          progressBar.style.display = 'none';
          progressFill.style.width = '0%';
        }, 1000);
      }, 500);

    } catch (error) {
      console.error('Screenshot error:', error);
      statusDiv.textContent = '错误：' + (error.message || '截图失败');
      statusDiv.className = 'status error';
      captureBtn.disabled = false;
      captureBtn.querySelector('.btn-text').textContent = '截取整个网页';
      progressBar.style.display = 'none';
      progressFill.style.width = '0%';
    }
  }

  // 截图按钮事件
  captureBtn.addEventListener('click', startScreenCapture);
});

// 睡眠函数
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 转换为JPEG格式
async function convertToJPEG(pngDataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      // 填充白色背景（JPEG不支持透明）
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 绘制图片
      ctx.drawImage(img, 0, 0);

      // 转换为JPEG（质量85%）
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      resolve(jpegDataUrl);
    };
    img.src = pngDataUrl;
  });
}

// 转换为PDF格式
async function convertToPDF(imageDataUrl, pageInfo) {
  return new Promise((resolve, reject) => {
    try {
      // 检查jsPDF是否已加载
      if (!window.jspdf) {
        reject(new Error('PDF生成库未加载'));
        return;
      }

      const img = new Image();
      img.onload = function() {
        try {
          // 先将PNG转换为压缩的JPEG以减小文件大小
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');

          // 填充白色背景
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // 绘制图片
          ctx.drawImage(img, 0, 0);

          // 转换为JPEG（质量70%以减小文件大小）
          const compressedImage = canvas.toDataURL('image/jpeg', 0.7);

          // 获取压缩后的图片尺寸
          const compressedImg = new Image();
          compressedImg.onload = function() {
            const imgWidth = compressedImg.width;
            const imgHeight = compressedImg.height;

            // PDF尺寸计算
            const pdfWidth = 210; // A4宽度（mm）
            const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

            // 创建PDF
            const pdf = new window.jspdf.jsPDF({
              orientation: pdfHeight > pdfWidth ? 'portrait' : 'landscape',
              unit: 'mm',
              format: [pdfWidth, pdfHeight]
            });

            // 添加压缩后的JPEG图片到PDF
            pdf.addImage(compressedImage, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

            // 生成blob
            const pdfBlob = pdf.output('blob');
            const pdfUrl = URL.createObjectURL(pdfBlob);

            resolve({ url: pdfUrl, blob: pdfBlob });
          };
          compressedImg.onerror = () => reject(new Error('图片压缩失败'));
          compressedImg.src = compressedImage;

        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = imageDataUrl;
    } catch (error) {
      reject(error);
    }
  });
}

// 拼接截图
async function stitchScreenshots(screenshots, pageInfo, stepHeight) {
  return new Promise((resolve, reject) => {
    try {
      const dpr = pageInfo.devicePixelRatio || 1;
      const viewportHeight = pageInfo.viewportHeight;
      const overlapHeight = viewportHeight - stepHeight; // 重叠部分的高度

      // 创建canvas - 使用物理像素尺寸
      const canvas = document.createElement('canvas');
      canvas.width = pageInfo.viewportWidth * dpr;
      canvas.height = pageInfo.fullHeight * dpr;
      const ctx = canvas.getContext('2d');

      let loadedCount = 0;
      const totalCount = screenshots.length;

      // 加载所有图片并绘制到canvas
      screenshots.forEach((screenshot, index) => {
        const img = new Image();

        img.onload = function() {
          if (index === 0) {
            // 第一张截图：完整绘制
            ctx.drawImage(img, 0, 0);
          } else if (index === totalCount - 1 && screenshot.scrollY >= pageInfo.fullHeight - viewportHeight) {
            // 最后一张截图：如果是滚动到底部的，绘制到canvas底部
            const drawY = (pageInfo.fullHeight - viewportHeight) * dpr;
            ctx.drawImage(img, 0, drawY);
          } else {
            // 中间的截图：裁剪掉顶部的重叠部分
            // 从源图片的 overlapHeight 位置开始取，高度为 stepHeight
            const sourceY = overlapHeight * dpr;  // 裁剪掉重叠部分
            const sourceHeight = stepHeight * dpr;
            const destY = (viewportHeight + (index - 1) * stepHeight) * dpr; // 绘制位置

            ctx.drawImage(
              img,
              0, sourceY,                           // 源图片：跳过重叠部分
              canvas.width, sourceHeight,           // 源尺寸：只取 stepHeight
              0, destY,                             // 目标位置
              canvas.width, sourceHeight            // 目标尺寸
            );
          }

          loadedCount++;

          // 所有图片都加载完成
          if (loadedCount === totalCount) {
            // 转换为dataURL
            const dataUrl = canvas.toDataURL('image/png');
            resolve(dataUrl);
          }
        };

        img.onerror = function() {
          reject(new Error('图片加载失败'));
        };

        img.src = screenshot.dataUrl;
      });

    } catch (error) {
      reject(error);
    }
  });
}
