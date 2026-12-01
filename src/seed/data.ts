/**
 * Seed content for the preview. Sourced from the current Muntigunung catalogues,
 * price lists (prices removed), brochures and the design prototype.
 * Image keys refer to files in /seed-assets (without .jpg).
 */

export type SeedVariant = { label: string; swatch?: string; image?: string }
export type SeedProduct = {
  ent: 'batik' | 'kriya' | 'boga'
  cat: string
  code: string
  name: string
  short: string
  description?: string
  material?: string
  size?: string
  leadTime?: string
  care?: string
  images: string[]
  variants?: SeedVariant[]
  finishes?: string[]
  moq?: number
  unit?: string
  featured?: boolean
  isNew?: boolean
  forBusiness?: ('hotels' | 'gifts' | 'retail' | 'custom')[]
  tags?: string[]
}

export const enterprises = [
  {
    slug: 'batik',
    name: 'Munti Batik',
    kind: 'Textiles',
    accentColor: '#2E3F73',
    type: 'catalogue',
    order: 1,
    heroImage: 'scene-batik-hero',
    tagline: 'Hand-drawn batik and botanical dyes on handwoven endek and GOTS-certified organic cotton.',
    story:
      'A village studio in the remote hills of Muntigunung where local women (ibu-ibu) transform natural fibres into timeless textiles. Starting with no experience, the artisans trained with Threads of Life and Batik Leksa Ganesha Studio, and now colour every cloth with botanical dyes sourced 100% in Indonesia: natural indigo for blues and ketapang leaves for golds.',
    highlights: ['Natural indigo & ketapang dyes', 'GOTS organic cotton voile', 'Hand-drawn wax (batik tulis)', 'Endek handwoven in Klungkung'],
    process: [
      { title: 'Weave', text: 'Endek is handwoven in neighbouring Klungkung from 100% cotton.' },
      { title: 'Draw', text: 'Motifs inspired by village life are drawn in hot wax by hand.' },
      { title: 'Dye', text: 'Dipped up to forty times in natural indigo for our darkest shade.' },
      { title: 'Finish', text: 'Pre-washed, hemmed and checked piece by piece.' },
    ],
    inquiryEmail: 'sales.muntibatik@gmail.com',
    whatsapp: '+62 856 0068 4920',
    teamName: 'Munti Batik studio team',
  },
  {
    slug: 'kriya',
    name: 'Munti Kriya',
    kind: 'Handicrafts',
    accentColor: '#9C5C33',
    type: 'catalogue',
    order: 2,
    heroImage: 'scene-hammock-hero',
    tagline: 'Handwoven hammocks, bags and lontar packaging for hotels, brands and gift buyers.',
    story:
      'The only hammocks of their kind made in Indonesia, handwoven with South American techniques by artisans in North-East Bali. Each piece can take up to 14 days on the loom. Our trained seamstresses also make bags and pouches in your fabric, and weavers make lontar baskets in the size you need.',
    highlights: ['Up to 14 days weaving per hammock', 'Carved camphor wood spreaders', 'Custom logo, sizes & fabrics'],
    process: [
      { title: 'Prepare', text: 'Soft cotton–polyester yarn is prepared for comfort and strength.' },
      { title: 'Weave', text: 'Up to 14 days on the loom using South American techniques.' },
      { title: 'Carve', text: 'Camphor wood spreader bars are carved by hand in Bali.' },
      { title: 'Personalise', text: 'Tassels, classic crochet or up to 11 characters of lettering.' },
    ],
    inquiryEmail: 'handicrafts.muntigunung@gmail.com',
    whatsapp: '+62 818 0562 0157',
    teamName: 'Munti Kriya handicraft team',
  },
  {
    slug: 'boga',
    name: 'Munti Boga',
    kind: 'Whole foods',
    accentColor: '#5B7432',
    type: 'catalogue',
    order: 3,
    heroImage: 'scene-rosella-harvest',
    tagline: 'Solar-dried cashews, rosella, mango, moringa, organic lontar sugar and Kusamba sea salt.',
    story:
      'Community-made whole foods from local farms. Cashews are cold-cracked and peeled by hand, rosella and mango are dried at low temperature in our solar dryers, and lontar sugar is tapped from palms on the dry slopes. Sold in Bali supermarkets and delivered to hotels within four working days.',
    highlights: ['Solar-dried at low temperature', 'Organic lontar palm sugar', 'Bali delivery within 4 working days'],
    process: [
      { title: 'Harvest', text: 'From village farms and lontar palms around Muntigunung.' },
      { title: 'Process', text: 'Cold-cracked, peeled and sorted by hand.' },
      { title: 'Dry', text: 'Gently solar-dried to keep flavour and nutrients.' },
      { title: 'Pack', text: 'Composite cans, glass jars, bulk packs or lontar baskets.' },
    ],
    inquiryEmail: 'sales@muntigunung.com',
    whatsapp: '+62 812 3999 9821',
    teamName: 'Munti Boga sales team',
  },
  {
    slug: 'lelana',
    name: 'Munti Lelana',
    kind: 'Treks & visits',
    accentColor: '#C8622A',
    type: 'experiences',
    order: 4,
    heroImage: 'trek-1',
    tagline: 'Private treks led by local guides, with real community impact.',
    story:
      'Award-winning private treks through the upper villages of Muntigunung, guided by the people who live there. Hotel pickup, breakfast with a volcano view and lunch by the sea. Winner of the Skål International Sustainable Tourism Award 2011.',
    highlights: ['Skål Sustainable Tourism Award', 'Groups of 2–10 guests', 'Hotel pickup included'],
    process: [],
    inquiryEmail: 'muntigunungtrekking@gmail.com',
    whatsapp: '+62 812 4697 0202',
    teamName: 'Munti Lelana trekking team',
  },
] as const

export const categories = [
  { slug: 'sarongs', name: 'Sarongs', ent: 'batik', image: 'sr24c-1' },
  { slug: 'shawls', name: 'Shawls', ent: 'batik', image: 'sc21b-1' },
  { slug: 'scarves', name: 'Square scarves', ent: 'batik', image: 'sq24b-2' },
  { slug: 'dye-services', name: 'Dye & batik services', ent: 'batik', image: 'dye-1' },
  { slug: 'fabrics', name: 'Fabrics', ent: 'batik', image: 'endekfabric-1' },
  { slug: 'hammocks', name: 'Hammocks', ent: 'kriya', image: 'agung-2' },
  { slug: 'hammock-chairs', name: 'Hammock chairs', ent: 'kriya', image: 'abang-2' },
  { slug: 'bags', name: 'Bags & pouches', ent: 'kriya', image: 'handbag-1' },
  { slug: 'lontar', name: 'Lontar packaging', ent: 'kriya', image: 'lontar-1' },
  { slug: 'cashews', name: 'Cashew nuts', ent: 'boga', image: 'rawcashew-1' },
  { slug: 'rosella', name: 'Rosella', ent: 'boga', image: 'rosellatea-2' },
  { slug: 'pantry', name: 'Sugar, mango & moringa', ent: 'boga', image: 'mango-2' },
  { slug: 'salt', name: 'Sea salt', ent: 'boga', image: 'seasalt-2' },
  { slug: 'gift-packs', name: 'Gift packs', ent: 'boga', image: 'lontar-2' },
] as const

const BATIK_LEAD = '2–3 weeks for 20–50 pcs'
const BATIK_CARE =
  'Hand wash cool with natural soap. Line dry in shade. Iron on cotton setting. Do not dry clean, tumble dry or use soaps containing bleach. A little colour may run on the first wash; this is normal for natural dyes.'
const HAMMOCK_CARE =
  'Store indoors or under cover when not in use and avoid direct sun and rain. Treat wooden spreaders occasionally with natural oil. To clean, shake off dust, hand wash in warm water with mild detergent, squeeze gently and hang to dry. Do not wring.'
const BOGA_LEAD = 'Bali delivery within 4 working days'
const BOGA_CARE = 'Store in a cool, dry place away from direct sunlight. Reseal after opening.'

const INDIGO_101 = { label: 'Dark indigo 101', swatch: '#1F2A4F' }
const INDIGO_100 = { label: 'Natural indigo 100', swatch: '#2E4F8F' }
const GOLD_300 = { label: 'Natural gold 300', swatch: '#C9973A' }
const GREEN_400 = { label: 'Natural green 400', swatch: '#3F5A3A' }

export const products: SeedProduct[] = [
  // ───────────────────────── Munti Batik
  {
    ent: 'batik', cat: 'sarongs', code: 'SR24A', featured: true,
    name: 'Endek sarong, Woven Bamboo motif',
    short: 'Handwoven endek with a wax motif drawn from the bamboo walls of mountain homes.',
    description:
      'Woven Bamboo (bedek) pays homage to the woven bamboo panelling used for the walls and roofs of traditional buildings in Bali. In Muntigunung you find this weaving near the temple and on the walls of homes in the higher mountain areas. Traditionally worn plain white as an under-layer, endek polos becomes a feature textile here, adorned with hand-illustrated wax relief and natural indigo.',
    material: 'Handwoven endek, 100% cotton', size: '220 × 92 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sr24a-1', 'sr24a-2', 'sr24a-3'], variants: [{ ...INDIGO_101, image: 'sr24a-1' }],
    moq: 20, unit: 'pcs', forBusiness: ['retail', 'gifts'], tags: ['sarong', 'endek', 'indigo'],
  },
  {
    ent: 'batik', cat: 'sarongs', code: 'SR24C', featured: true,
    name: 'Endek sarong, Bamboo River motif',
    short: 'A reminder of how precious water is: the river by the studio is dry most of the year.',
    description:
      'The bamboo-lined river near our batik studio is dry most of the year, and water tanks collect rain during the monsoon. Bamboo River is a reminder of the preciousness of natural resources. Hand batik, plant-dyed and handwoven.',
    material: 'Handwoven endek, 100% cotton', size: '220 × 92 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sr24c-1', 'sr24c-2', 'sr24c-3', 'sr24c-4', 'sr24c-5'],
    variants: [{ ...INDIGO_101, image: 'sr24c-1' }, { ...GOLD_300, image: 'sr24c-2' }],
    moq: 20, unit: 'pcs', forBusiness: ['retail', 'hotels'], tags: ['sarong', 'endek'],
  },
  {
    ent: 'batik', cat: 'shawls', code: 'SC21B', featured: true,
    name: 'Organic voile shawl, Moringa motif',
    short: 'Moringa grows in abundance here and earns families an income. Sheer, soft and plant-dyed.',
    description:
      'Moringa (kelor) has been used for generations in Balinese cooking and is known for its medicinal properties. In Muntigunung the community earns an income growing and harvesting moringa as part of one of its social enterprises. Printed by hand on GOTS-certified organic cotton voile.',
    material: 'GOTS-certified organic cotton voile', size: '70 × 200 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sc21b-1', 'sc21b-2', 'sc21b-3', 'sc21b-4', 'sc21b-5'],
    variants: [{ ...INDIGO_100, image: 'sc21b-1' }, { ...GOLD_300, image: 'sc21b-2' }, { ...GREEN_400, image: 'sc21b-3' }],
    finishes: ['Hand-rolled hem', 'Machine stitch & fringe'],
    moq: 20, unit: 'pcs', forBusiness: ['retail', 'gifts'], tags: ['shawl', 'voile', 'kelor'],
  },
  {
    ent: 'batik', cat: 'shawls', code: 'SC21E',
    name: 'Organic voile shawl, Bija motif',
    short: 'Inspired by the blessed rice given to Balinese Hindus during worship ceremonies.',
    description:
      'A reflection of ritual: bija is the blessed rice pressed to the forehead after prayer. Hand batik and plant dyed on soft, sheer organic cotton voile.',
    material: 'GOTS-certified organic cotton voile', size: '70 × 200 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sc21e-1', 'sc21e-2', 'sc21e-3', 'sc21e-4'],
    variants: [{ ...INDIGO_100, image: 'sc21e-1' }, { ...GOLD_300, image: 'sc21e-2' }, { ...GREEN_400, image: 'sc21e-3' }],
    finishes: ['Hand-rolled hem', 'Machine stitch & fringe'],
    moq: 20, unit: 'pcs', forBusiness: ['retail', 'gifts'], tags: ['shawl', 'voile'],
  },
  {
    ent: 'batik', cat: 'scarves', code: 'SQ24B', isNew: true,
    name: 'Square scarf, Bija motif',
    short: 'A compact hand-batik piece, popular for corporate gifts and hotel boutiques.',
    description: 'Wear it as a head wrap, neck scarf, top or bag accent. Hand batik with natural indigo on organic cotton.',
    material: 'Organic cotton', size: '70 × 70 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sq24b-1', 'sq24b-2', 'sq24b-3', 'sq24b-4'],
    variants: [{ label: 'Classic indigo 100', swatch: '#2E4F8F', image: 'sq24b-1' }, { ...INDIGO_101, image: 'sq24b-2' }],
    moq: 20, unit: 'pcs', forBusiness: ['gifts', 'retail'], tags: ['scarf', 'gift'],
  },
  {
    ent: 'batik', cat: 'scarves', code: 'SQ24R', isNew: true,
    name: 'Square scarf, Rosella motif',
    short: 'Rosella flowers from our Munti Boga farms, drawn in wax and dipped in dark indigo.',
    material: 'Organic cotton', size: '70 × 70 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sq24r-1', 'sq24r-2'], variants: [{ ...INDIGO_101 }],
    moq: 20, unit: 'pcs', forBusiness: ['gifts', 'retail'], tags: ['scarf', 'rosella'],
  },
  {
    ent: 'batik', cat: 'scarves', code: 'SQ24RM',
    name: 'Square scarf, Rosella Marble',
    short: 'Rosella motif over a soft marbled ground in classic indigo.',
    material: 'Organic cotton', size: '70 × 70 cm', leadTime: BATIK_LEAD, care: BATIK_CARE,
    images: ['sq24rm-1', 'sq24r-2'], variants: [{ label: 'Classic indigo 100', swatch: '#2E4F8F' }],
    moq: 20, unit: 'pcs', forBusiness: ['gifts'], tags: ['scarf'],
  },
  {
    ent: 'batik', cat: 'dye-services', code: 'DYE',
    name: 'Single-colour natural dye, by the metre',
    short: 'Small-batch piece dyeing in indigo, ketapang gold or green, on our fabrics or yours.',
    description:
      'Core colours: 100 Natural Indigo, 101 Dark Indigo, 102 Light Indigo, 300 Natural Gold and 400 Natural Green. Gradations in various colourways available. Maximum fabric length per piece is 3 m.',
    material: 'Handwoven cotton, organic voile or your fabric', size: 'Up to 3 m per piece',
    leadTime: 'Sampling order from 6 m', images: ['dye-1', 'dye-2'],
    variants: [
      { label: '100 Natural indigo', swatch: '#2E4F8F' }, { label: '101 Dark indigo', swatch: '#1F2A4F' },
      { label: '102 Light indigo', swatch: '#7D9CC9' }, { label: '300 Natural gold', swatch: '#C9973A' },
      { label: '400 Natural green', swatch: '#3F5A3A' },
    ],
    moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['dye', 'custom', 'service'],
  },
  {
    ent: 'batik', cat: 'dye-services', code: 'BTK-M',
    name: 'Custom batik tulis, by the metre',
    short: 'Traditional hand-drawn wax techniques for your contemporary motifs.',
    material: 'Handwoven cotton, organic voile or your fabric', size: 'Up to 3 m per piece',
    leadTime: 'Sampling order from 6 m', images: ['batiktulis-1', 'batiktulis-2', 'batiktulis-3'],
    finishes: ['Dye and batik', 'Batik only'],
    moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['batik', 'custom', 'service'],
  },
  {
    ent: 'batik', cat: 'dye-services', code: 'SHB-M',
    name: 'Shibori & tie-dye, by the metre',
    short: 'Arashi shibori, scrunch shibori and tie-dye effects in natural indigo.',
    material: 'Handwoven cotton, organic voile or your fabric', size: 'Up to 3 m per piece',
    leadTime: 'Sampling order from 6 m', images: ['shibori-1', 'shibori-2'],
    variants: [{ label: 'Arashi shibori' }, { label: 'Shibori scrunch' }, { label: 'Tie-dye' }],
    moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['shibori', 'custom'],
  },
  {
    ent: 'batik', cat: 'dye-services', code: 'GRD-M',
    name: 'Indigo gradation dye',
    short: 'Ombré gradations from light to dark indigo, dyed piece by piece.',
    material: 'Your choice of fabric', size: 'Up to 3 m per piece', leadTime: 'Sampling order from 6 m',
    images: ['gradation-1', 'dye-1'], moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['gradation', 'ombre'],
  },
  {
    ent: 'batik', cat: 'fabrics', code: 'FAB-HC',
    name: 'Handwoven Bali cotton, 150 GSM',
    short: 'Good drape, opaque, soft hand-feel after washing. For garments and soft furnishings.',
    material: '100% cotton, handwoven in Bali', size: 'Width 95–100 cm', leadTime: 'Confirmed in your quote',
    images: ['endekfabric-1', 'endekfabric-2'], moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['fabric'],
  },
  {
    ent: 'batik', cat: 'fabrics', code: 'FAB-OV',
    name: 'GOTS organic cotton voile',
    short: 'Excellent drape and a soft hand-feel. 60 GSM sheer or 100 GSM semi-opaque.',
    material: 'GOTS-certified organic cotton', size: 'Width 150 cm', leadTime: 'Confirmed in your quote',
    images: ['voile-1', 'voile-2'], variants: [{ label: '60 GSM, sheer' }, { label: '100 GSM, semi-opaque' }],
    moq: 12, unit: 'm', forBusiness: ['custom'], tags: ['fabric', 'organic'],
  },

  // ───────────────────────── Munti Kriya
  {
    ent: 'kriya', cat: 'hammocks', code: 'AGUNG', featured: true,
    name: 'Agung spreader bar hammock',
    short: 'Our largest hammock stays open so you can stretch out. A centrepiece for suites and terraces.',
    description:
      'Inspired by Bali’s most majestic mountain, the Agung is the largest in our collection, designed to stay open and invite you to fully stretch out. Balinese-carved camphor wood makes it a striking centrepiece for indoor or covered outdoor spaces. Customise the fringe with tassels, classic crochet or up to 11 characters of lettering.',
    material: '60% cotton, 40% polyester; carved camphor wood',
    size: 'Total length ~3.30 m (body ~2.25 m) × width ~1.10 m · ~4.8 kg',
    leadTime: 'Up to 14 days weaving per piece', care: HAMMOCK_CARE,
    images: ['agung-1', 'agung-2', 'agung-3', 'agung-4', 'agung-5'],
    variants: [{ label: 'Natural', swatch: '#EDE3D1' }],
    finishes: ['Tassels', 'Classic crochet', 'Crochet lettering (up to 11 characters)'],
    moq: 5, unit: 'pcs', forBusiness: ['hotels', 'retail'], tags: ['hammock', 'spreader'],
  },
  {
    ent: 'kriya', cat: 'hammocks', code: 'BATUR', featured: true,
    name: 'Batur classic hammock',
    short: 'Our original design. Without a spreader, the body cradles you for a weightless feel.',
    description:
      'Minimal yet full-bodied. The fabric body naturally cradles your form, finished with delicate tassels. Perfect for neutral interiors and tranquil covered spaces.',
    material: '60% cotton, 40% polyester', size: 'Total length ~3.50 m (body ~2.25 m) × width ~1.10 m · ~3.5 kg',
    leadTime: 'Up to 14 days weaving per piece', care: HAMMOCK_CARE,
    images: ['batur-1', 'batur-2', 'batur-3', 'batur-4'], variants: [{ label: 'Natural', swatch: '#EDE3D1' }],
    finishes: ['Tassels'], moq: 5, unit: 'pcs', forBusiness: ['hotels', 'retail'], tags: ['hammock'],
  },
  {
    ent: 'kriya', cat: 'hammock-chairs', code: 'ABANG', featured: true,
    name: 'Abang hammock chair',
    short: 'Handwoven body, crochet finish and a carved spreader. Made for patios and reading corners.',
    material: '60% cotton, 40% polyester; carved camphor wood', size: 'Height ~1.65 m × width ~1.10 m · ~3.5 kg',
    leadTime: 'Up to 14 days weaving per piece', care: HAMMOCK_CARE,
    images: ['abang-1', 'abang-2', 'abang-3', 'abang-4'], variants: [{ label: 'Natural', swatch: '#EDE3D1' }],
    moq: 5, unit: 'pcs', forBusiness: ['hotels', 'retail'], tags: ['chair', 'hammock'],
  },
  {
    ent: 'kriya', cat: 'hammocks', code: 'TAPAK', isNew: true,
    name: 'Tapak baby hammock',
    short: 'A petite hammock for little ones, reading nooks or playful toy storage.',
    description: 'All the soul of our full-sized pieces in a compact size. Creates a soft, quiet space for children and adds a calm vibe to kids’ rooms.',
    material: '60% cotton, 40% polyester', size: 'Total length ~2.20 m (body ~1.35 m) · ~2.5 kg',
    leadTime: 'Up to 14 days weaving per piece', care: HAMMOCK_CARE,
    images: ['tapak-1', 'tapak-2', 'tapak-3'], variants: [{ label: 'Natural', swatch: '#EDE3D1' }],
    finishes: ['Tassels'], moq: 5, unit: 'pcs', forBusiness: ['hotels', 'retail', 'gifts'], tags: ['baby', 'kids'],
  },
  {
    ent: 'kriya', cat: 'bags', code: 'BAG-H',
    name: 'Hand bag',
    short: 'Sewn by women seamstresses from Muntigunung in endek, batik or coloured blacu.',
    material: 'Endek, batik or coloured blacu', size: '~26 × 11 × 21 cm', leadTime: 'Confirmed in your quote',
    images: ['handbag-1', 'handbag-2'],
    variants: [{ label: 'Red blacu', swatch: '#9E2A2B' }, { label: 'Brown blacu', swatch: '#8A6B4E' }, { label: 'Batik indigo', swatch: '#2E3F73' }],
    finishes: ['No logo', 'Embroidered logo', 'Printed logo'],
    unit: 'pcs', forBusiness: ['gifts', 'retail', 'custom'], tags: ['bag'],
  },
  {
    ent: 'kriya', cat: 'bags', code: 'BAG-S',
    name: 'Shopping bag',
    short: 'A roomy everyday tote with a sturdy base, made to your colours.',
    material: 'Endek, batik or coloured blacu', size: '~43 × 9 × 39 cm', leadTime: 'Confirmed in your quote',
    images: ['shopping-1', 'shopping-2'],
    variants: [{ label: 'Red blacu', swatch: '#9E2A2B' }, { label: 'Brown blacu', swatch: '#8A6B4E' }],
    finishes: ['No logo', 'Embroidered logo', 'Printed logo'],
    unit: 'pcs', forBusiness: ['gifts', 'retail', 'hotels'], tags: ['bag', 'tote'],
  },
  {
    ent: 'kriya', cat: 'bags', code: 'BAG-B',
    name: 'Beach bag',
    short: 'Generous beach and pool bag for resort boutiques and guest amenities.',
    material: 'Endek, batik or coloured blacu', size: '~36 × 21 × 33 cm', leadTime: 'Confirmed in your quote',
    images: ['shopping-1', 'handbag-2'], finishes: ['No logo', 'Embroidered logo', 'Printed logo'],
    unit: 'pcs', forBusiness: ['hotels', 'retail'], tags: ['bag', 'beach'],
  },
  {
    ent: 'kriya', cat: 'bags', code: 'POUCH', featured: true,
    name: 'Pouch with your logo',
    short: 'Add embroidery or logo printing for a finish that carries your brand.',
    material: 'Endek, batik or coloured blacu', size: '~28 × 8 × 14 cm', leadTime: 'Confirmed in your quote',
    images: ['pouch-1', 'pouch-2'],
    variants: [{ label: 'Natural', swatch: '#E9DFCC' }, { label: 'Red', swatch: '#9E2A2B' }, { label: 'Black', swatch: '#222222' }],
    finishes: ['No logo', 'Embroidered logo', 'Printed logo'],
    unit: 'pcs', forBusiness: ['gifts', 'hotels', 'custom'], tags: ['pouch', 'logo', 'amenity'],
  },
  {
    ent: 'kriya', cat: 'lontar', code: 'LONTAR',
    name: 'Lontar packaging, custom size',
    short: 'Hand-woven lontar baskets sized for your amenities, gifts or event favours.',
    description: 'Natural packaging tailored to your business or event: choose the shape, size and colour, and add custom embroidery or decoupage with your logo.',
    material: 'Lontar palm leaf', size: 'Made to your size', leadTime: 'Confirmed in your quote',
    images: ['lontar-1', 'lontar-2'], finishes: ['Plain', 'Embroidered logo', 'Decoupage logo'],
    unit: 'pcs', forBusiness: ['hotels', 'gifts', 'custom'], tags: ['basket', 'packaging'],
  },

  // ───────────────────────── Munti Boga
  {
    ent: 'boga', cat: 'cashews', code: 'M-RAW',
    name: 'Raw cashew nuts, vacuum pack',
    short: 'Cold-cracked, hand-peeled and solar-dried in Muntigunung. Natural, no flavour.',
    description: 'Cashews collected and purchased in Muntigunung, cold-cracked and manually peeled to keep their delicate flavour and texture, then gently dried at low temperature.',
    material: 'Cashew nuts', size: '100 g – 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rawcashew-1'],
    variants: [{ label: '100 g (M100)' }, { label: '250 g (M250)' }, { label: '500 g (M500)' }, { label: '1 kg (M1000)' }, { label: '1 kg split cashew (MS1000)' }],
    unit: 'packs', forBusiness: ['hotels', 'retail'], tags: ['cashew', 'nuts'],
  },
  ...(
    [
      ['CPCN', 'Natural', 'cn-natural-1', 'Simply roasted with nothing added.'],
      ['CCNS', 'Sea salt', 'cn-seasalt-1', 'Roasted with Kusamba sea salt.'],
      ['CRCN', 'Garlic & salt', 'cn-garlic-1', 'Roasted with garlic and sea salt.'],
      ['CSCN', 'Chili & lontar sugar', 'cn-chili-1', 'Spiced with chili and organic lontar palm sugar.'],
      ['CCCN', 'Curry', 'cn-curry-1', 'Warm curry spices, roasted in.'],
      ['CTCN', 'Bali herbal mix', 'cn-herbal-1', 'A blend of Balinese herbs and spices.'],
    ] as const
  ).map(([code, flavour, img, short], i): SeedProduct => ({
    ent: 'boga', cat: 'cashews', code, featured: i === 3,
    name: `Roasted cashews, ${flavour.toLowerCase()}`,
    short: `${short} Hand-peeled and solar-roasted at low temperature.`,
    material: 'Cashews, Bali sea salt, spices', size: '75 g, 130 g or 500 g',
    leadTime: BOGA_LEAD, care: BOGA_CARE, images: [img, 'rawcashew-1'],
    variants: [{ label: '75 g can' }, { label: '130 g can' }, { label: '500 g pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail', 'gifts'], tags: ['cashew', 'snack'],
  })),
  {
    ent: 'boga', cat: 'rosella', code: 'CRT70', featured: true,
    name: 'Rosella tea',
    short: 'Tart, ruby-red and caffeine-free, from rosella grown on volcanic soil by village farmers.',
    description: 'Each crimson flower is cultivated, harvested and processed in Muntigunung, then dried by the sun at low temperature. Rich in vitamins and minerals; supports digestion and natural detoxification.',
    material: 'Dried rosella calyx', size: '70 g can or 500 g pack', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rosellatea-1', 'rosellatea-2'], variants: [{ label: '70 g can (CRT70)' }, { label: '500 g pack (RT500)' }],
    unit: 'units', forBusiness: ['hotels', 'retail', 'gifts'], tags: ['tea', 'rosella'],
  },
  {
    ent: 'boga', cat: 'rosella', code: 'CRS75',
    name: 'Rosella sweet',
    short: 'Candied rosella petals: a tangy, guilt-free snack.',
    material: 'Rosella, lontar sugar', size: '75 g, 150 g or 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rosellasweet-1', 'rosellasweet-2'], variants: [{ label: '75 g can' }, { label: '150 g can' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['retail', 'gifts'], tags: ['rosella', 'snack'],
  },
  {
    ent: 'boga', cat: 'rosella', code: 'CRTP50',
    name: 'Rosella powder',
    short: 'Finely ground rosella for drinks, smoothies and bakery.',
    material: 'Dried rosella calyx', size: '50 g can or 1 kg pack', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rosellatea-2', 'rosellatea-1'], variants: [{ label: '50 g can' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail'], tags: ['rosella', 'powder'],
  },
  {
    ent: 'boga', cat: 'rosella', code: 'RJN100',
    name: 'Rosella jam',
    short: 'Bright, tangy jam in a 100 g glass jar, made for breakfast buffets.',
    material: 'Rosella, sugar', size: '100 g glass jar', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rosellatea-2'], unit: 'jars', forBusiness: ['hotels', 'retail'], tags: ['jam'],
  },
  {
    ent: 'boga', cat: 'pantry', code: 'CPS',
    name: 'Organic lontar palm sugar',
    short: 'Low-glycemic, unrefined crystal sugar from lontar palms on the dry slopes.',
    description: 'Produced from the sap of the lontar palm (Borassus flabellifer), not coconut. Manually harvested, cooked and air-dried into crystals. It looks, tastes, dissolves and melts almost exactly like sugar.',
    material: 'Lontar palm sap', size: '75 g jar to 20 kg sack', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['sugar-1', 'sugar-2', 'sugar-3'],
    variants: [{ label: '75 g glass jar (PSB75)' }, { label: '100 g can (CPS100)' }, { label: '500 g can (CPS500)' }, { label: '20 kg sack (PS20)' }],
    unit: 'units', featured: true, forBusiness: ['hotels', 'retail'], tags: ['sugar', 'organic'],
  },
  {
    ent: 'boga', cat: 'pantry', code: 'CDM',
    name: 'Dried mango',
    short: 'Sun-sweet chewy slices with nothing added, solar-dried at low temperature.',
    material: 'Mango', size: '75 g, 150 g or 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['mango-1', 'mango-2'], variants: [{ label: '75 g can' }, { label: '150 g can' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail', 'gifts'], tags: ['mango', 'snack'],
  },
  {
    ent: 'boga', cat: 'pantry', code: 'CMP',
    name: 'Moringa powder',
    short: 'Hand-harvested leaves, low-heat dried to keep enzymes and nutrients intact.',
    material: 'Moringa leaf', size: '50 g to 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['moringa-1', 'moringa-2'], variants: [{ label: '50 g can' }, { label: '250 g pack' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail'], tags: ['moringa', 'superfood'],
  },
  {
    ent: 'boga', cat: 'salt', code: 'CSS80',
    name: 'Kusamba sea salt',
    short: 'Sun-evaporated on black volcanic sand and crystallised in coconut-log vessels.',
    material: 'Bali sea salt', size: '80 g to 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['seasalt-1', 'seasalt-2'], variants: [{ label: '80 g can' }, { label: '80 g glass jar' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail'], tags: ['salt'],
  },
  {
    ent: 'boga', cat: 'salt', code: 'CRSN80',
    name: 'Rosella salt',
    short: 'Kusamba sea salt infused with rosella for colour and a tangy finish.',
    material: 'Bali sea salt, rosella', size: '80 g to 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['rosellasalt-1', 'rosellasalt-2'], variants: [{ label: '80 g can' }, { label: '80 g glass jar' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail', 'gifts'], tags: ['salt', 'rosella'],
  },
  {
    ent: 'boga', cat: 'salt', code: 'CMSN80',
    name: 'Moringa salt',
    short: 'Kusamba sea salt blended with moringa leaf.',
    material: 'Bali sea salt, moringa', size: '80 g to 1 kg', leadTime: BOGA_LEAD, care: BOGA_CARE,
    images: ['moringasalt-1', 'rosellasalt-2'], variants: [{ label: '80 g can' }, { label: '80 g glass jar' }, { label: '1 kg pack' }],
    unit: 'units', forBusiness: ['hotels', 'retail'], tags: ['salt', 'moringa'],
  },
  {
    ent: 'boga', cat: 'gift-packs', code: 'LB3', featured: true,
    name: '3-in-1 lontar gift basket',
    short: 'Three whole-food favourites in a hand-woven lontar basket. Our best-selling corporate gift.',
    material: 'Lontar basket, choice of 3 foods', size: '150 g', leadTime: 'Confirmed in your quote',
    images: ['lontar-1', 'lontar-2'],
    variants: [{ label: 'Cashew, rosella sweet, mango' }, { label: 'Choose my own three' }],
    finishes: ['Standard tag', 'Custom logo tag'],
    unit: 'baskets', forBusiness: ['gifts', 'hotels'], tags: ['gift', 'basket', 'corporate'],
  },
  {
    ent: 'boga', cat: 'gift-packs', code: 'LB75',
    name: 'Lontar pouch basket, single treat',
    short: 'A small hand-woven lontar basket with one 75 g treat. Ideal as a turndown or welcome gift.',
    material: 'Lontar basket', size: '75 g', leadTime: 'Confirmed in your quote',
    images: ['lontar-2', 'lontar-1'],
    variants: [{ label: 'Roasted cashew (RCNLB75)' }, { label: 'Rosella sweet (RSLB75)' }, { label: 'Dried mango (DMLB75)' }],
    unit: 'baskets', forBusiness: ['hotels', 'gifts'], tags: ['gift', 'amenity'],
  },
]

export const experiences = [
  {
    slug: 'moderate-trek',
    name: 'Moderate trek',
    level: 'Moderate',
    duration: 'Full day · about 10 hours',
    order: 1,
    image: 'trek-1',
    shortDescription: 'The classic full day from lakeside Songan through two upper villages, ending with lunch by the sea.',
    description:
      'Our moderate route begins at the lakeside village of Songan and winds through wild vegetation to hamlets along the hillside, with views of Lake Batur, Mount Agung and the Indian Ocean. Accompanied by English-speaking guides and villagers, you’ll see a part of Bali most Balinese have never visited, and learn how the community secured water and built livelihoods.',
    itinerary: [
      ['5:00', 'Pickup from South Bali (6:00 from Ubud)'],
      ['7:45', 'Start walking, with frequent breaks'],
      ['8:15', 'Breakfast with seasonal fruit and a volcano view'],
      ['10:45', 'Visit two upper villages and their craft projects'],
      ['11:30', 'Stop at the Development Center'],
      ['13:00', 'Lunch and a swim by the sea'],
      ['15:00', 'Drive back to your hotel'],
    ],
  },
  {
    slug: 'light-trek',
    name: 'Light trek',
    level: 'Easy',
    duration: 'Full day · about 9 hours',
    order: 2,
    image: 'trek-2',
    shortDescription: 'A gentler route for mixed-fitness groups, with the same village welcome and lunch by the sea.',
    description: 'Shorter walking sections and more time in the villages. Ideal for families with older children and guests who prefer an easy pace.',
    itinerary: [
      ['5:30', 'Pickup from your hotel'],
      ['8:15', 'Short walk to a viewpoint for breakfast'],
      ['9:30', 'Village walk with a local guide'],
      ['11:00', 'Lontar weaving and hammock workshops'],
      ['13:00', 'Lunch by the sea'],
      ['15:00', 'Drive back to your hotel'],
    ],
  },
  {
    slug: 'production-visit',
    name: 'Production visit',
    level: 'Easy',
    duration: 'Half day',
    order: 3,
    image: 'scene-loom',
    shortDescription: 'See cashews solar-dried, hammocks woven and batik dyed at the Development Center.',
    description: 'A behind-the-scenes visit for buyers, hotel teams and curious travellers. Meet the artisans, see each step of production and taste the whole foods.',
    itinerary: [
      ['9:00', 'Welcome at the Development Center'],
      ['9:30', 'Munti Boga: cracking, peeling and solar drying'],
      ['10:30', 'Munti Kriya: hammock looms and lontar weaving'],
      ['11:30', 'Munti Batik: wax drawing and indigo dyeing'],
      ['12:30', 'Tasting and shop'],
    ],
  },
] as const

export const trekIncludes = [
  'Hotel or villa pickup and drop-off',
  'Breakfast with seasonal local fruit',
  'Lunch by the beach',
  'Snacks, water and a small backpack',
  'English-speaking guide with village guides',
]
