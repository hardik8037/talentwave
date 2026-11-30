import os
from PIL import Image

input_dir = "public/images/hero-fallback"
frames = [
    ("frame-0.png", "stage-0-sculpture.webp"),
    ("frame-15.png", "stage-1-initiation.webp"),
    ("frame-35.png", "stage-2-billow.webp"),
    ("frame-57.png", "stage-3-blast.webp"),
    ("frame-80.png", "stage-4-dispersal.webp"),
]

for src_name, out_name in frames:
    src_path = os.path.join(input_dir, src_name)
    if not os.path.exists(src_path):
        print(f"Skipping {src_name}, not found")
        continue

    img = Image.open(src_path).convert("RGB")
    orig_w, orig_h = img.size
    print(f"Processing {src_name} ({orig_w}x{orig_h})...")

    # 1. Desktop High-Res (1920 wide)
    dest_w = 1920
    dest_h = int(orig_h * (dest_w / orig_w))
    desktop_img = img.resize((dest_w, dest_h), Image.Resampling.LANCZOS)
    desktop_out = os.path.join(input_dir, out_name)
    desktop_img.save(desktop_out, "WEBP", quality=86, method=6)
    size_kb = os.path.getsize(desktop_out) / 1024
    print(f"Saved {desktop_out}: {size_kb:.1f} KB")

    # 2. Mobile Center Crop (750x1200 centered on sculpture/nucleus)
    # The central sculpture is around the center of the image
    crop_w = int(orig_h * 0.65)
    left = (orig_w - crop_w) // 2
    right = left + crop_w
    mobile_crop = img.crop((left, 0, right, orig_h))
    mobile_img = mobile_crop.resize((750, int(750 * (orig_h / crop_w))), Image.Resampling.LANCZOS)
    mobile_out = os.path.join(input_dir, f"mobile-{out_name}")
    mobile_img.save(mobile_out, "WEBP", quality=85, method=6)
    mob_kb = os.path.getsize(mobile_out) / 1024
    print(f"Saved {mobile_out}: {mob_kb:.1f} KB")

print("Conversion complete!")

