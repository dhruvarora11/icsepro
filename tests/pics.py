"""The photos that some tests hand in. They are drawn here instead of being kept in git, because two of them are 4 MB each.
run.py calls make() before any test starts, so no test depends on another one having run first."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = ('small.png', 'big.jpg', 'big_rot.jpg')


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


def make(here=HERE):
    """draw the ones that are missing. Each is written under another name first, so a run that was stopped never leaves half a picture"""
    want = [n for n in NAMES if not os.path.exists(os.path.join(here, n))]
    if not want: return
    try:
        import numpy as np
        from PIL import Image
    except ImportError:
        raise SystemExit('The tests need three Python packages: python -m pip install -r tests/requirements.txt')
    rng = np.random.default_rng(1)
    for n in want:
        p = os.path.join(here, n); t = os.path.join(here, 'new-' + n)
        if n == 'small.png': Image.new('RGB', (600, 400), (250, 250, 250)).save(t)
        else:
            im = noisy(rng, 4000, 3000); ex = im.getexif()
            if n == 'big_rot.jpg': ex[0x0112] = 6  # a phone photo that needs a quarter turn
            im.save(t, quality=95, exif=ex)
        os.replace(t, p)


if __name__ == '__main__': make()
