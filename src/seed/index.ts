/**
 * Seeds the CMS with preview content.
 * Run with: npm run seed   (set SEED_FRESH=1 to wipe catalogue data and photos first)
 */
import path from 'path'
import fs from 'fs'
import { getPayload } from 'payload'
import config from '@payload-config'
import { categories, enterprises, experiences, products, trekIncludes } from './data'

const ASSETS = path.resolve(process.cwd(), 'seed-assets')

const ALT: Record<string, string> = {
  'scene-landscape': 'Mount Batur and the lake seen from the hills of Muntigunung',
  'scene-children': 'Children from Muntigunung smiling',
  'scene-rosella-harvest': 'Two women harvesting rosella on a hillside',
  'scene-batik-women': 'Munti Batik artisans wearing their sarongs',
  'scene-weavers': 'Hammock weavers holding a finished hammock fringe',
  'scene-loom': 'A weaver at a hammock loom',
  'scene-dryer': 'Solar dryer racks at the Development Center',
  'scene-batik-hero': 'Models wearing Munti Batik textiles',
  'scene-hammock-hero': 'An Agung hammock on a villa terrace',
}

async function run() {
  const payload = await getPayload({ config })
  // `payload run` does not forward CLI flags, so SEED_FRESH=1 is the reliable switch.
  const fresh = process.argv.includes('--fresh') || process.env.SEED_FRESH === '1'

  if (fresh) {
    for (const c of ['products', 'categories', 'experiences', 'enterprises', 'media'] as const) {
      // Bulk delete works in batches, so repeat until the collection is empty.
      while ((await payload.count({ collection: c })).totalDocs > 0) {
        await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true })
      }
    }
    payload.logger.info('Cleared catalogue collections')
  }

  // ── media
  const media = new Map<string, number>()
  const existing = await payload.find({ collection: 'media', limit: 1000, pagination: false })
  for (const m of existing.docs) if (m.filename) media.set(m.filename.replace(/\.[^.]+$/, ''), m.id)

  const img = async (key: string, alt?: string): Promise<number> => {
    if (media.has(key)) return media.get(key)!
    const filePath = path.join(ASSETS, `${key}.jpg`)
    if (!fs.existsSync(filePath)) throw new Error(`Missing seed image ${filePath}`)
    const doc = await payload.create({
      collection: 'media',
      data: { alt: alt || ALT[key] || key.replace(/[-_]\d+$/, '').replace(/-/g, ' ') },
      filePath,
    })
    media.set(key, doc.id)
    return doc.id
  }

  // ── enterprises
  const ents = new Map<string, number>()
  for (const e of enterprises) {
    const data = {
      name: e.name,
      slug: e.slug,
      kind: e.kind,
      accentColor: e.accentColor,
      type: e.type,
      order: e.order,
      tagline: e.tagline,
      story: e.story,
      heroImage: await img(e.heroImage, `${e.name}`),
      highlights: e.highlights.map((text) => ({ text })),
      process: e.process.map((p) => ({ ...p })),
      inquiryEmail: e.inquiryEmail,
      whatsapp: e.whatsapp,
      teamName: e.teamName,
    }
    const found = await payload.find({ collection: 'enterprises', where: { slug: { equals: e.slug } }, limit: 1 })
    const doc = found.docs[0]
      ? await payload.update({ collection: 'enterprises', id: found.docs[0].id, data })
      : await payload.create({ collection: 'enterprises', data })
    ents.set(e.slug, doc.id)
  }
  payload.logger.info(`Enterprises: ${ents.size}`)

  // ── categories
  const cats = new Map<string, number>()
  let order = 0
  for (const c of categories) {
    const data = { name: c.name, slug: c.slug, enterprise: ents.get(c.ent)!, order: order++, image: await img(c.image) }
    const found = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1 })
    const doc = found.docs[0]
      ? await payload.update({ collection: 'categories', id: found.docs[0].id, data })
      : await payload.create({ collection: 'categories', data })
    cats.set(c.slug, doc.id)
  }
  payload.logger.info(`Categories: ${cats.size}`)

  // ── products
  const prods = new Map<string, number>()
  order = 0
  for (const p of products) {
    const images: number[] = []
    for (const k of p.images) images.push(await img(k, p.name))
    const variants = []
    for (const v of p.variants || []) {
      variants.push({ label: v.label, swatch: v.swatch, image: v.image ? await img(v.image, p.name) : undefined })
    }
    const data = {
      name: p.name,
      code: p.code,
      shortDescription: p.short,
      description: p.description,
      material: p.material,
      size: p.size,
      leadTime: p.leadTime,
      care: p.care,
      images,
      variants,
      finishes: (p.finishes || []).map((label) => ({ label })),
      moqQty: p.moq,
      unit: p.unit || 'pcs',
      enterprise: ents.get(p.ent)!,
      category: cats.get(p.cat)!,
      featured: Boolean(p.featured),
      isNew: Boolean(p.isNew),
      forBusiness: p.forBusiness,
      tags: p.tags,
      status: 'published' as const,
      order: order++,
      slug: '',
    }
    const found = await payload.find({ collection: 'products', where: { code: { equals: p.code } }, limit: 1 })
    const doc = found.docs[0]
      ? await payload.update({ collection: 'products', id: found.docs[0].id, data: { ...data, slug: found.docs[0].slug } })
      : await payload.create({ collection: 'products', data })
    prods.set(p.code, doc.id)
  }
  payload.logger.info(`Products: ${prods.size}`)

  // ── experiences
  for (const x of experiences) {
    const data = {
      name: x.name,
      slug: x.slug,
      level: x.level,
      duration: x.duration,
      order: x.order,
      shortDescription: x.shortDescription,
      description: x.description,
      image: await img(x.image, x.name),
      gallery: x.slug === 'moderate-trek' ? [await img('trek-2'), await img('trek-3'), await img('trek-4')] : [],
      itinerary: x.itinerary.map(([time, text]) => ({ time, text })),
      includes: trekIncludes.map((text) => ({ text })),
      groupMin: 2,
      groupMax: 10,
    }
    const found = await payload.find({ collection: 'experiences', where: { slug: { equals: x.slug } }, limit: 1 })
    if (found.docs[0]) await payload.update({ collection: 'experiences', id: found.docs[0].id, data })
    else await payload.create({ collection: 'experiences', data })
  }

  // ── globals
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      announcement: 'Wholesale & corporate orders welcome · Bali delivery within 4 working days',
      ticker: [
        'Skål International Sustainable Tourism Award',
        'GOTS-certified organic cotton',
        'Dyed with indigo and ketapang leaves',
        'Hammocks handwoven over 14 days',
        'Solar-dried in Muntigunung',
        'Supporting 36 villages in North-East Bali',
      ].map((text) => ({ text })),
      footerBlurb:
        'Community social enterprises of the Muntigunung Community Development Program in North-East Bali. Every order supports water, work and education for more than 1,000 families.',
      generalEmail: 'sales@muntigunung.com',
      generalPhone: '+62 361 424 619',
      productionAddress: 'Development Center Muntigunung\nTianyar Barat, Kubu, Karangasem, Bali',
      shopAddress: 'Muntigunung Shop\nJl. Danau Poso 57, Sanur, Denpasar Selatan, Bali',
      officeHours: 'Mon–Fri 08.30–16.30 · Sat 08.30–14.00 (WITA)',
      socials: [
        { label: 'Instagram · Munti Batik', url: 'https://instagram.com/muntibatik' },
        { label: 'Instagram · Muntigunung', url: 'https://instagram.com/muntigunung' },
        { label: 'TripAdvisor', url: 'https://www.tripadvisor.com' },
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroTitle: 'Handmade in the hills of Muntigunung, Bali',
      heroSubtitle:
        'Batik, hammocks, whole foods and treks from one community. Browse everything in one place and send a single request for a quote.',
      heroImage: await img('scene-landscape'),
      enterprisesTitle: 'Four enterprises, one community',
      enterprisesText: 'Each keeps its own character. All of them share one mountain, one team and one way to order.',
      featuredTitle: 'Pieces buyers ask about most',
      howTitle: 'Ordering, without the long forms',
      howSteps: [
        { title: 'Browse', text: 'Every product with its sizes, colours and minimum order. No PDFs to download.' },
        { title: 'Build a quote list', text: 'Add items from any enterprise and set the quantity for each one.' },
        { title: 'Get one tailored quote', text: 'Your request reaches the right team, who reply with pricing and lead times.' },
      ],
      impactTitle: 'What every order supports',
      impactText:
        'Muntigunung was once among the driest and poorest areas of Bali. Since 2004, rainwater roofs, tanks and social enterprises have changed what is possible for more than 1,000 families.',
      impactImage: await img('scene-children'),
      lelanaTitle: 'Walk with the people who live here',
      lelanaText:
        'Private treks led by local guides, with hotel pickup, breakfast on the trail and lunch by the sea. Winner of the Skål International Sustainable Tourism Award.',
      lelanaImage: await img('trek-1'),
    },
  })

  await payload.updateGlobal({
    slug: 'story-page',
    data: {
      impactTitle: 'From water to livelihoods',
      impactIntro:
        'Muntigunung is home to more than 1,000 families (around 6,000 people) in 36 small villages. There is no rain between May and December and no natural water source. The program started with water, then health, education and income.',
      impactImage: await img('scene-elder'),
      timeline: [
        { year: '2004', title: 'Partners join', text: 'Future for Children, a Swiss NPO, works with Yayasan Dian Desa and Mitra Samya.' },
        { year: '2006', title: 'Water first', text: 'Specially designed roofs and tanks bring a year-round water supply.' },
        { year: '2007', title: 'Trekking begins', text: 'Treks start creating work and income for village guides.' },
        { year: '2008', title: 'Home industry', text: 'Cashew nuts and lontar palm sugar become the first food products.' },
        { year: '2011', title: 'Recognised', text: 'Muntigunung Trekking receives the Skål International Sustainable Tourism Award.' },
        { year: '2018', title: 'Milestones', text: '80% of villages with water, 96% with toilets, 200+ jobs and child mortality near zero.' },
        { year: '2019', title: 'MCSE founded', text: 'PT Munti Cahaya Sejahtera is established to grow the enterprises.' },
        { year: 'Today', title: 'One home', text: 'Batik, Kriya, Boga and Lelana together on one website.' },
      ],
      programs: [
        { title: 'Water supply', text: 'Rainwater catchment roofs and tanks provide at least 25 litres per person per day.', image: await img('scene-river') },
        { title: 'Food', text: 'Cashews, rosella, mango and moringa processed by hand and solar-dried.', image: await img('scene-food-team') },
        { title: 'Handicrafts', text: 'Hammocks, bags and lontar baskets made by trained weavers and seamstresses.', image: await img('scene-weavers') },
        { title: 'Batik', text: 'A natural dye studio run by village women.', image: await img('scene-batik-women') },
        { title: 'Trekking', text: 'Village guides lead visitors through the upper hamlets.', image: await img('trek-3') },
        { title: 'Education', text: 'Programs to help every child attend school.', image: await img('scene-children') },
      ],
      aboutTitle: 'About Muntigunung',
      aboutLead:
        'Muntigunung Community Social Enterprise (MCSE) was born from a poverty eradication program in North-East Bali. Our vision is a harmonious balance between economic well-being and environmental sustainability.',
      aboutBody: [
        {
          text: 'In 2004, Muntigunung faced extreme poverty, water scarcity and limited access to healthcare and education. Many women had no choice but to go begging in the tourist areas of South Bali. The Muntigunung Development Program was launched to change that, starting with water.',
        },
        {
          text: 'Beginning as a small home industry in 2008, the community nurtured local resources like cashew nuts and lontar palm sugar into thriving businesses. In 2019 PT Munti Cahaya Sejahtera was established to expand the impact and ensure competitive costs and exceptional quality.',
        },
        {
          text: 'Today the buildings that harvest rainwater also house the workshops where food, hammocks, bags, baskets and batik are made. Profits are reinvested in the community.',
        },
      ],
      aboutImage: await img('scene-food-team2'),
      quote:
        'We feel fortunate to have found a way to support local families by working together with them to build access to clean water, health and educational services, and to create job opportunities.',
      values: [
        { title: 'Fair trade & local sourcing', text: 'Fair prices for local farmers and producers.' },
        { title: 'Local employment', text: 'Jobs and skill development for community members.' },
        { title: 'Hand processing', text: 'Methods that preserve natural goodness.' },
        { title: 'Environmental responsibility', text: 'Minimal chemicals, less waste.' },
        { title: 'High quality', text: 'Products and services that meet the highest standards.' },
        { title: 'Community reinvestment', text: 'Profits flow back into the community.' },
      ],
      partners: [{ name: 'Future for Children' }, { name: 'Yayasan Dian Desa' }, { name: 'Mitra Samya' }, { name: 'Threads of Life' }],
    },
  })

  const pick = (...codes: string[]) => codes.map((c) => prods.get(c)!).filter(Boolean)
  await payload.updateGlobal({
    slug: 'business-page',
    data: {
      title: 'Made for hotels, brands and gift buyers',
      intro: 'Tell us what you are making. We combine the right enterprises into one quote, with one point of contact.',
      solutions: [
        {
          key: 'hotels',
          title: 'Hotels & resorts',
          description:
            'Furnish rooms and terraces with Agung and Batur hammocks, present amenities in lontar baskets and welcome guests with Munti Boga treats.',
          image: await img('agung-5'),
          bullets: ['Hammocks from 5 pieces', 'Lontar amenity baskets in your size', 'Guest treks with hotel pickup'].map((text) => ({ text })),
          starterSet: pick('AGUNG', 'BATUR', 'LB75', 'CRT70'),
        },
        {
          key: 'gifts',
          title: 'Corporate gifts',
          description: 'Gifts with a story your team and clients will remember, packed by hand in lontar.',
          image: await img('lontar-1'),
          bullets: ['3-in-1 lontar gift baskets', 'Pouches with your embroidered logo', 'Hand-batik square scarves'].map((text) => ({ text })),
          starterSet: pick('LB3', 'POUCH', 'SQ24B'),
        },
        {
          key: 'retail',
          title: 'Retail & stockists',
          description: 'Stock a range that sells itself, already sold in Bali supermarkets and boutiques.',
          image: await img('scene-food-team'),
          bullets: ['Whole-food range for shelves', 'Shawls and scarves from 20 pieces', 'Wholesale terms in your quote'].map((text) => ({ text })),
          starterSet: pick('CSCN', 'CRT70', 'CPS', 'SC21B'),
        },
        {
          key: 'custom',
          title: 'Custom production',
          description: 'Bring your own design or fabric. We dye, batik, sew or weave it in small batches.',
          image: await img('batiktulis-1'),
          bullets: ['Natural dye and batik from 12 m', 'Sampling orders from 6 m', 'Bags made in your fabric'].map((text) => ({ text })),
          starterSet: pick('DYE', 'BTK-M', 'LONTAR'),
        },
      ],
    },
  })

  // ── admin user
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@muntigunung.local'
  const password = process.env.SEED_ADMIN_PASSWORD || 'muntigunung-preview'
  const users = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (!users.docs[0]) {
    await payload.create({ collection: 'users', data: { email, password, name: 'Preview admin', role: 'admin' } })
    payload.logger.info(`Created admin user ${email}`)
  }

  payload.logger.info('Seed complete ✔')
  process.exit(0)
}

try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
