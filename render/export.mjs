// Turns the full size renders in out/ into the images the site uses.
import sharp from 'sharp'

const target = '../public/img/'
const webp = { quality: 88, alphaQuality: 95 }

await sharp('out/hero.png').trim().resize({ width: 880 }).webp(webp).toFile(`${target}hero.webp`)
for (const name of ['uso', 'cisco', 'info']) {
  await sharp(`out/${name}.png`)
    .resize(640, 520, { fit: 'contain', position: 'bottom', background: '#0000' })
    .webp(webp)
    .toFile(`${target}${name}.webp`)
}
