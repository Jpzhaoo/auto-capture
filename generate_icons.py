#!/usr/bin/env python3
"""
生成Chrome插件所需的图标文件
"""

from PIL import Image, ImageDraw
import os

def create_icon(size):
    """创建指定尺寸的图标"""
    # 创建图片
    img = Image.new('RGB', (size, size), color='white')
    draw = ImageDraw.Draw(img)

    # 绘制渐变背景（简化为纯色）
    for y in range(size):
        # 创建渐变效果
        r = int(102 + (118 - 102) * y / size)
        g = int(126 + (75 - 126) * y / size)
        b = int(234 + (162 - 234) * y / size)
        draw.line([(0, y), (size, y)], fill=(r, g, b))

    # 绘制相机图标（简化版）
    scale = size / 128

    # 相机主体（矩形）
    body_x = int(size * 0.2)
    body_y = int(size * 0.35)
    body_w = int(size * 0.6)
    body_h = int(size * 0.45)

    draw.rounded_rectangle(
        [body_x, body_y, body_x + body_w, body_y + body_h],
        radius=int(size * 0.08),
        fill='white'
    )

    # 相机顶部凸起
    top_x = int(size * 0.35)
    top_y = int(size * 0.25)
    top_w = int(size * 0.3)
    top_h = int(size * 0.12)

    draw.rounded_rectangle(
        [top_x, top_y, top_x + top_w, top_y + top_h],
        radius=int(size * 0.04),
        fill='white'
    )

    # 镜头（圆形）
    lens_x = int(size * 0.5)
    lens_y = int(size * 0.57)
    lens_r = int(size * 0.15)

    draw.ellipse(
        [lens_x - lens_r, lens_y - lens_r, lens_x + lens_r, lens_y + lens_r],
        fill='#764ba2'
    )

    # 镜头内圈
    inner_r = int(lens_r * 0.6)
    draw.ellipse(
        [lens_x - inner_r, lens_y - inner_r, lens_x + inner_r, lens_y + inner_r],
        fill='#667eea'
    )

    # 闪光灯（仅在较大图标上显示）
    if size >= 48:
        flash_x = int(size * 0.75)
        flash_y = int(size * 0.42)
        flash_r = int(size * 0.04)
        draw.ellipse(
            [flash_x - flash_r, flash_y - flash_r, flash_x + flash_r, flash_y + flash_r],
            fill='white'
        )

    return img

def main():
    """主函数"""
    # 确保icons目录存在
    os.makedirs('icons', exist_ok=True)

    # 生成不同尺寸的图标
    sizes = [16, 48, 128]

    for size in sizes:
        print(f'生成 {size}x{size} 图标...')
        icon = create_icon(size)
        filename = f'icons/icon{size}.png'
        icon.save(filename, 'PNG')
        print(f'✓ 已保存: {filename}')

    print('\n所有图标生成完成！')

if __name__ == '__main__':
    main()
