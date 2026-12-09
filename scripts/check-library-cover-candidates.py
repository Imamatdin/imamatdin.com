import urllib.request, io, base64, json, concurrent.futures
from PIL import Image, ImageOps, ImageChops
sources = json.loads("{\"manson-harper\":\"https://i.harperapps.com/covers/9780062457714/y648.jpg\",\"manson-google\":\"https://books.google.com/books/content?id=eifwjwEACAAJ&printsec=frontcover&img=1&zoom=1\",\"greenlights-ebook\":\"https://images.penguinrandomhouse.com/cover/9780593139141\",\"greenlights-google\":\"https://books.google.com/books/content?id=sULYDwAAQBAJ&printsec=frontcover&img=1&zoom=1\",\"greenlights-paperback\":\"https://images.penguinrandomhouse.com/cover/9780593139158\",\"hamming-stripe\":\"https://i5.walmartimages.com/seo/The-Art-of-Doing-Science-and-Engineering-Hardcover-9781732265172_ec6e3664-2f56-467d-890a-0e17d1613e5d.f6d27c117be30bbbacaf6343ca77f6e7.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768\",\"dweck\":\"https://images.penguinrandomhouse.com/cover/9780345472328\",\"obama\":\"https://images.penguinrandomhouse.com/cover/9781524763169\",\"gogol\":\"https://images.penguinrandomhouse.com/cover/9780812971194\"}")
def check(pair):
    name, url = pair
    try:
        request = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(request, timeout=12) as r:
            data = r.read(4000001)
        if len(data)>4000000: raise ValueError('oversize')
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert('RGB')
        if im.width<100 or im.height<100: raise ValueError('tiny image')
        if name=='hamming-stripe':
            diff=ImageChops.difference(im,Image.new('RGB',im.size,'white')).convert('L').point(lambda p: 255 if p>30 else 0)
            box=diff.getbbox()
            if box: im=im.crop(box)
        im.thumbnail((500,750), Image.Resampling.LANCZOS)
        buf=io.BytesIO()
        im.save(buf,format='JPEG',quality=85,optimize=True)
        b64=base64.b64encode(buf.getvalue()).decode('ascii')
        return name, im.size, b64
    except Exception as e:
        print('COVER_ERROR', name, repr(e), flush=True)
        return None
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    for result in pool.map(check,sources.items()):
        if not result: continue
        name,size,b64=result
        print('COVER_OK',name,size,len(b64),flush=True)
        for i in range(0,len(b64),4000): print('COVER_DATA',name,b64[i:i+4000],flush=True)
