import os
from PIL import Image

images = [
    ('public/slider-1.jpg', [('public/slider-1-768.webp', 768, 90), ('public/slider-1-1280.webp', 1280, 90)]),
    ('public/slider-2.jpg', [('public/slider-2-768.webp', 768, 90), ('public/slider-2-1280.webp', 1280, 90)]),
    ('public/slider-3.jpg', [('public/slider-3-768.webp', 768, 90), ('public/slider-3-1280.webp', 1280, 90)]),
    ('src/assets/principal-photo.jpg', [('src/assets/principal-photo-350.webp', 350, 92), ('src/assets/principal-photo-674.webp', 674, 92)]),
    ('src/assets/director-photo.jpg', [('src/assets/director-photo-350.webp', 350, 92)]),
    ('src/assets/apsacs-logo.jpg', [('src/assets/apsacs-logo.webp', 120, 95)])
]

for src, variants in images:
    if os.path.exists(src):
        img = Image.open(src)
        for dest, target_width, quality in variants:
            if target_width <= img.width:
                aspect = img.height / img.width
                target_height = int(target_width * aspect)
                resized = img.resize((target_width, target_height), Image.Resampling.LANCZOS)
                resized.save(dest, 'WEBP', quality=quality)
                print(f"Generated {dest} ({os.path.getsize(dest)} B)")

print("Responsive WebP image generation complete.")
