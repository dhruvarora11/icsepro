"""Makes the photos that t7 and s14 choose in Check my answer. They are too big to keep on GitHub, so a fresh copy of the project does not have them.
run.py calls make() before any test starts. Needs Pillow and numpy."""
import io, os
HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = ('big_rot.jpg', 'big.jpg', 'small.png')


def noisy(rng, w, h):
    """a photo-like page: paper gradient, ruled lines, handwriting-like scribbles, light sensor noise"""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    yy, xx = np.mgrid[0:h, 0:w]
    base = (225 + 20 * np.sin(xx / 900.0) + 15 * np.cos(yy / 700.0)).clip(0, 255)
    im = Image.fromarray(np.stack([base, base * 0.98, base * 0.94], axis=-1).astype(np.uint8)); d = ImageDraw.Draw(im)
    for y in range(120, h, 110): d.line([(80, y), (w - 80, y)], fill=(150, 170, 210), width=3)
    for y in range(160, h - 100, 110):
        x = 120
        while x < w - 200:
            seg = int(rng.integers(30, 160)); d.line([(x, y), (x + seg // 2, y - int(rng.integers(20, 60))), (x + seg, y)], fill=(20, 20, 70), width=int(rng.integers(4, 8)))
            x += seg + int(rng.integers(15, 50))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    return Image.fromarray((np.asarray(im).astype(np.float32) + rng.normal(0, 4, (h, w, 3))).clip(0, 255).astype(np.uint8))


def make():
    """makes the photos if one is missing"""
    if all(os.path.exists(os.path.join(HERE, n)) for n in NAMES): return
    import numpy as np
    from PIL import Image
    rng = np.random.default_rng(1)
    def keep(name, im, kind, **k):  # in one step, so that nothing can read half a photo
        f = io.BytesIO(); im.save(f, kind, **k); part = os.path.join(HERE, f'{name}.{os.getpid()}.part')
        with open(part, 'wb') as o: o.write(f.getvalue())
        os.replace(part, os.path.join(HERE, name))
    # a big landscape phone photo with EXIF orientation 6 (needs a 90-degree turn), a big plain one, and a small one (sent as it is)
    im = noisy(rng, 4000, 3000); ex = im.getexif(); ex[0x0112] = 6; keep('big_rot.jpg', im, 'JPEG', quality=95, exif=ex)
    keep('big.jpg', noisy(rng, 4000, 3000), 'JPEG', quality=95)
    keep('small.png', Image.new('RGB', (600, 400), (250, 250, 250)), 'PNG')


if __name__ == '__main__':
    make()
