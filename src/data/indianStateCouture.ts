export type HeritageRegion = 'North' | 'West' | 'South' | 'East' | 'Northeast' | 'Central';

export interface StateAttireProfile {
  title: string;
  fabric: string;
  motifs: string;
  occasion: string;
}

export interface IndianStateCouture {
  id: string;
  name: string;
  region: HeritageRegion;
  cluster: string;
  tagline: string;
  story: string;
  giTags: string[];
  swatches: string[];
  /** Approximate percentage coordinates on the stylized India Heritage Map (0-100) */
  mapCoords: { x: number; y: number };
  women: StateAttireProfile;
  men: StateAttireProfile;
  /** Keywords used to match live catalog products from the backend */
  catalogKeywords: string[];
}

export const HERITAGE_REGIONS: Array<'All' | HeritageRegion> = [
  'All',
  'North',
  'West',
  'South',
  'East',
  'Northeast',
  'Central',
];

export const INDIAN_STATE_COUTURE: IndianStateCouture[] = [
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    region: 'West',
    cluster: 'Jaipur · Jodhpur · Kota',
    tagline: 'Royal Bandhani, Gotapatti & Jodhpuri Bandhgala',
    story:
      'Rooted in Rajputana royal courts, Rajasthan pairs feather-light Kota Doria and tie-dye Bandhani with hand-beaten Gotapatti and structured Jodhpur tailoring.',
    giTags: ['Kota Doria (GI)', 'Jaipur Block Print (GI)', 'Zardozi Craft'],
    swatches: ['#881337', '#EA580C', '#FDE68A', '#D97706'],
    mapCoords: { x: 25, y: 37 },
    women: {
      title: 'Bandhani & Gotapatti Poshaak / Ghagra',
      fabric: 'Georgette, Mulberry Silk & Kota Doria',
      motifs: 'Shikari tie-dye dots, peacock gota appliqués & marigold borders',
      occasion: 'Bridal Trousseau · Teej · Sangeet',
    },
    men: {
      title: 'Jodhpuri Bandhgala & Hand-tied Safa',
      fabric: 'Raw Silk, Velvet & Suiting Wool',
      motifs: 'Antique brass buttons, zardozi collar & leheriya turban',
      occasion: 'Groom Baraat · Reception · Royal Formal',
    },
    catalogKeywords: ['Jodhpuri', 'Bandhani', 'Zardozi', 'Bandhgala', 'Sherwani', 'Lehenga'],
  },
  {
    id: 'uttar-pradesh',
    name: 'Uttar Pradesh',
    region: 'North',
    cluster: 'Varanasi · Lucknow',
    tagline: 'Banarasi Katan Brocade & Nawabi Chikankari',
    story:
      'From the sacred looms of Kashi to the shadow-work ateliers of Awadh, Uttar Pradesh defines India’s heirloom gold-zari weaves and delicate white-on-white muslin embroidery.',
    giTags: ['Banarasi Brocade (GI)', 'Lucknow Chikankari (GI)'],
    swatches: ['#7F1D1D', '#D4AF37', '#FAF5EE', '#065F46'],
    mapCoords: { x: 46, y: 35 },
    women: {
      title: 'Banarasi Katan Silk Saree & Chikankari Anarkali',
      fabric: 'Pure Mulberry Katan Silk & Chanderi Organza',
      motifs: 'Kadwa floral jaal, Shikargah & Tepchi shadow work',
      occasion: 'Wedding Phere · Diwali · Heritage Gifting',
    },
    men: {
      title: 'Lucknowi Chikankari Kurta & Brocade Bundi',
      fabric: 'Cotton Muslin, Tussar & Tanchoi Silk',
      motifs: 'Murri-phanda floral embroidery & woven zari Nehru collar',
      occasion: 'Mehendi · Puja · Evening Soirée',
    },
    catalogKeywords: ['Banarasi', 'Varanasi', 'Chikankari', 'Lucknowi', 'Katan', 'Organza'],
  },
  {
    id: 'gujarat',
    name: 'Gujarat',
    region: 'West',
    cluster: 'Patan · Bhuj · Jamnagar',
    tagline: 'Double-Ikat Patan Patola & Kutchi Mirror Work',
    story:
      'Home to the centuries-old Salvi weavers of Patan, Gujarat produces mathematical double-ikat silks and vibrant Aabhla mirror-embroidered festive ensembles.',
    giTags: ['Patan Patola (GI)', 'Kutch Embroidery (GI)', 'Tangaliya (GI)'],
    swatches: ['#B91C1C', '#F59E0B', '#047857', '#1E3A8A'],
    mapCoords: { x: 20, y: 48 },
    women: {
      title: 'Patan Patola Saree & Kutchi Chaniya Choli',
      fabric: 'Pure Patola Silk & Handspun Cotton',
      motifs: 'Navratna geometric grids, elephant & parrot motifs, shisha mirrors',
      occasion: 'Navratri · Garba · Wedding Vidai',
    },
    men: {
      title: 'Embroidered Kediyu & Kutchi Woollen Shawl',
      fabric: 'Handloom Cotton & Kala Cotton Wool',
      motifs: 'Dhabla weave borders & fine rabari stitchwork',
      occasion: 'Sangeet · Cultural Galas',
    },
    catalogKeywords: ['Patola', 'Bandhani', 'Mirror', 'Lehenga', 'Saree'],
  },
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    region: 'West',
    cluster: 'Yeola · Paithan',
    tagline: '9-Yard Nauvari Paithani & Royal Pheta',
    story:
      'Woven along the Godavari since Satavahana times, Paithani is celebrated for tapestry-woven gold borders and iridescent peacock-feather pallus.',
    giTags: ['Paithani Sarees (GI)', 'Karvat Kathi (GI)'],
    swatches: ['#6B21A8', '#EC4899', '#D4AF37', '#15803D'],
    mapCoords: { x: 31, y: 58 },
    women: {
      title: 'Yeola Nauvari Paithani Silk Saree',
      fabric: 'Pure Mulberry Silk with Real Gold Zari',
      motifs: 'Bangadi Mor (peacock in bangle), lotus & narali borders',
      occasion: 'Maharashtrian Bridal · Gudi Padwa',
    },
    men: {
      title: 'Dhoti-Kurta with Silk Pheta & Paithani Uparne',
      fabric: 'Raw Silk & Handwoven Cotton',
      motifs: 'Muniya parrot border stole & pleated saffron/maroon pheta',
      occasion: 'Wedding Muhurat · Festive Ceremonies',
    },
    catalogKeywords: ['Paithani', 'Mulberry', 'Silk', 'Saree', 'Kurta'],
  },
  {
    id: 'tamil-nadu',
    name: 'Tamil Nadu',
    region: 'South',
    cluster: 'Kanchipuram · Chettinad',
    tagline: 'Temple-Border Kanjeevaram & Gold Veshti',
    story:
      'Renowned as the Queen of South Indian Silks, Kanchipuram looms interlock three-ply mulberry silk with pure silver-gold korvai temple borders.',
    giTags: ['Kanchipuram Silk (GI)', 'Chettinad Cotton (GI)'],
    swatches: ['#7C2D12', '#4C1D95', '#FBBF24', '#BE123C'],
    mapCoords: { x: 42, y: 83 },
    women: {
      title: 'Korvai Temple-Border Kanjeevaram Saree',
      fabric: 'Heavy 3-Ply Mulberry Silk',
      motifs: 'Yali, gandaberunda, temple spires & rudraksham checks',
      occasion: 'South Indian Muhurtham · Temple Weddings',
    },
    men: {
      title: 'Silk Veshti (Dhoti) & Gold Angavastram',
      fabric: 'Pure Mulberry & Tussar Silk',
      motifs: 'Mayilkan (peacock-eye) zari border',
      occasion: 'Muhurtham · Pongal · Classical Concerts',
    },
    catalogKeywords: ['Kanjeevaram', 'Temple', 'Zari', 'Purple', 'Gold'],
  },
  {
    id: 'kerala',
    name: 'Kerala',
    region: 'South',
    cluster: 'Balaramapuram · Kasaragod',
    tagline: 'Unbleached Ivory Kasavu & Burnished Gold',
    story:
      'Kerala’s quiet-luxury aesthetic shines in unbleached handspun cotton edged with pure kasavu gold tissue—minimalist, breathable, and timeless.',
    giTags: ['Balaramapuram Saree (GI)', 'Chendamangalam (GI)'],
    swatches: ['#FAF7F2', '#D4AF37', '#14532D', '#991B1B'],
    mapCoords: { x: 35, y: 84 },
    women: {
      title: 'Mundum Neriyathum / Kasavu Tissue Set Saree',
      fabric: 'Fine Combed Cotton & Gold Zari Tissue',
      motifs: 'Kara gold stripes & hand-painted mural pallus',
      occasion: 'Onam · Vishu · Morning Temple Weddings',
    },
    men: {
      title: 'Kasavu Kara Mundu & Crisp Jubba',
      fabric: 'Handloom Cotton & Linen-Silk',
      motifs: 'Double-gold kara border',
      occasion: 'Onam · Groom Morning Rituals',
    },
    catalogKeywords: ['Ivory', 'Gold', 'Tissue', 'Silk', 'Saree'],
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    region: 'South',
    cluster: 'Mysore · Ilkal · Molakalmuru',
    tagline: 'Fluid Mysore Crepe Silk & Mysore Peta',
    story:
      'Patronized by the Wadiyar dynasty, Mysore silk is prized for its liquid drape, minimalist zari borders, and regal ceremonial headgear.',
    giTags: ['Mysore Silk (GI)', 'Ilkal Saree (GI)'],
    swatches: ['#831843', '#0F766E', '#EAB308', '#1E293B'],
    mapCoords: { x: 34, y: 72 },
    women: {
      title: 'Mysore Georgette-Crepe & Ilkal Tope Teni Saree',
      fabric: 'Pure Mysore Silk Crepe',
      motifs: 'Mango butti, kasuti geometric embroidery & gold zari lines',
      occasion: 'Dasara · Receptions · Daytime Ceremonies',
    },
    men: {
      title: 'Silk Panche, Kurta & Zari Mysore Peta',
      fabric: 'Mysore Mulberry Silk',
      motifs: 'Gilded royal turban with structured pleats',
      occasion: 'Felicitations · Weddings',
    },
    catalogKeywords: ['Crepe', 'Silk', 'Emerald', 'Saree'],
  },
  {
    id: 'telangana',
    name: 'Telangana',
    region: 'South',
    cluster: 'Pochampally · Gadwal · Narayanpet',
    tagline: 'Geometric Pochampally Ikat & Gadwal Zari',
    story:
      'Master dyers resist-dye warp and weft yarns before weaving, creating feathered diamond geometry in Pochampally and featherweight Gadwal silks.',
    giTags: ['Pochampally Ikat (GI)', 'Gadwal Saree (GI)'],
    swatches: ['#991B1B', '#0369A1', '#F59E0B', '#111827'],
    mapCoords: { x: 42, y: 65 },
    women: {
      title: 'Pochampally Double-Ikat & Gadwal Kuttu Saree',
      fabric: 'Mercerized Cotton-Silk & Mulberry Silk',
      motifs: 'Telia Rumal diamonds & contrasting kuttu temple borders',
      occasion: 'Festive Gatherings · Bridal Trousseau',
    },
    men: {
      title: 'Ikat Bandhgala Jacket & Pancha',
      fabric: 'Handloom Pochampally Silk',
      motifs: 'Architectural diamond ikat weave',
      occasion: 'Cocktail · Cultural Evenings',
    },
    catalogKeywords: ['Ikat', 'Gadwal', 'Saree', 'Bandhgala'],
  },
  {
    id: 'west-bengal',
    name: 'West Bengal',
    region: 'East',
    cluster: 'Bishnupur · Shantipur · Murshidabad',
    tagline: 'Narrative Baluchari Silk & Whisper-Light Jamdani',
    story:
      'Bengal weaves poetry into silk and cotton—from mythological Mahabharata scenes on Baluchari pallus to translucent muslin Jamdani florals.',
    giTags: ['Baluchari (GI)', 'Shantipur Saree (GI)', 'Dhaniakhali (GI)'],
    swatches: ['#9F1239', '#FAF7F2', '#B45309', '#1E293B'],
    mapCoords: { x: 64, y: 48 },
    women: {
      title: 'Swarnachari / Baluchari & Jamdani Saree',
      fabric: 'Mulberry Silk & Ultra-Fine Cotton Muslin',
      motifs: 'Epic mythological panels, panna hajar & lotus jamdani',
      occasion: 'Durga Puja · Sindoor Khela · Literary Galas',
    },
    men: {
      title: 'Murshidabad Garad Dhoti & Silk Panjabi',
      fabric: 'Undyed Garad Silk & Tussar',
      motifs: 'Crisp crimson temple border',
      occasion: 'Puja · Bengali Wedding Ceremonies',
    },
    catalogKeywords: ['Baluchari', 'Jamdani', 'Crimson', 'Silk', 'Saree'],
  },
  {
    id: 'odisha',
    name: 'Odisha',
    region: 'East',
    cluster: 'Sambalpur · Nuapatna',
    tagline: 'Sacred Sambalpuri Bandha (Ikat) & Pasapalli',
    story:
      'Inspired by Jagannath temple geometry, Odisha’s Bandha weavers create crisp conch, chakra, and chessboard Pasapalli motifs dyed into every thread.',
    giTags: ['Sambalpuri Bandha (GI)', 'Bomkai Silk (GI)'],
    swatches: ['#7F1D1D', '#111827', '#F5F5F4', '#D97706'],
    mapCoords: { x: 57, y: 55 },
    women: {
      title: 'Sambalpuri Pasapalli & Bomkai Silk Saree',
      fabric: 'Tussar & Mulberry Ikat Silk',
      motifs: 'Chessboard pasapalli, shankha (conch) & rudraksha borders',
      occasion: 'Festive · Heritage Art Events',
    },
    men: {
      title: 'Sambalpuri Ikat Kurta & Pasapalli Stole',
      fabric: 'Handwoven Cotton & Tussar',
      motifs: 'Geometric monochrome & maroon borders',
      occasion: 'Day Weddings · Formal Gatherings',
    },
    catalogKeywords: ['Sambalpuri', 'Tussar', 'Saree', 'Kurta'],
  },
  {
    id: 'bihar',
    name: 'Bihar',
    region: 'East',
    cluster: 'Bhagalpur · Madhubani',
    tagline: 'Bhagalpuri Tussar Silk & Hand-Painted Madhubani',
    story:
      'Known as India’s Silk City, Bhagalpur spins textured wild Tussar silk that serves as the living canvas for Mithila’s intricate Madhubani folk art.',
    giTags: ['Bhagalpuri Silk (GI)', 'Madhubani Painting (GI)'],
    swatches: ['#92400E', '#DC2626', '#FEF3C7', '#1E293B'],
    mapCoords: { x: 59, y: 39 },
    women: {
      title: 'Hand-Painted Madhubani Tussar Silk Saree',
      fabric: 'Wild Bhagalpuri Tussar & Ghicha Silk',
      motifs: 'Mithila lotus, peacock & fish prosperity motifs',
      occasion: 'Cultural Galas · Chhath · Daytime Weddings',
    },
    men: {
      title: 'Bhagalpuri Tussar Nehru Jacket & Kurta',
      fabric: 'Handspun Tussar Linen-Silk',
      motifs: 'Natural slub texture with subtle antique buttons',
      occasion: 'Formal Daytime · Festive Hosting',
    },
    catalogKeywords: ['Tussar', 'Silk', 'Saree', 'Kurta'],
  },
  {
    id: 'assam',
    name: 'Assam',
    region: 'Northeast',
    cluster: 'Sualkuchi (Manchester of the East)',
    tagline: 'Naturally Golden Muga Silk Mekhela Chador',
    story:
      'Exclusive to Assam’s Brahmaputra valley, Muga silk shimmers with a natural liquid-gold luster that grows richer with every wash.',
    giTags: ['Muga Silk of Assam (GI)'],
    swatches: ['#D4AF37', '#991B1B', '#FAF7F2', '#065F46'],
    mapCoords: { x: 80, y: 35 },
    women: {
      title: 'Two-Piece Golden Muga Mekhela Chador',
      fabric: '100% Wild Golden Muga Silk',
      motifs: 'Kinkhwab lion motifs, Kaziranga flora & Miri geometric borders',
      occasion: 'Bihu · Assamese Bridal · Royal Galas',
    },
    men: {
      title: 'Eri / Muga Silk Kurta, Dhoti & Phulam Gamosa',
      fabric: 'Peace Eri Silk & Golden Muga',
      motifs: 'Woven red diamond phulam border',
      occasion: 'Bihu · Ceremonial Hosting',
    },
    catalogKeywords: ['Muga', 'Gold', 'Silk', 'Stole'],
  },
  {
    id: 'manipur',
    name: 'Manipur',
    region: 'Northeast',
    cluster: 'Imphal · Wangkhei',
    tagline: 'Translucent Wangkhei Phee & Moirang Phanek',
    story:
      'Handwoven on backstrap and throw-shuttle looms, Manipuri textiles pair delicate sheer cotton wraps with temple-step Moirang Phee borders.',
    giTags: ['Wangkhei Phee (GI)', 'Shaphee Lanphee (GI)'],
    swatches: ['#BE123C', '#FAF7F2', '#1E3A8A', '#CA8A04'],
    mapCoords: { x: 85, y: 42 },
    women: {
      title: 'Moirang Phee Phanek & Wangkhei Innaphi',
      fabric: 'Sheer Handspun Cotton & Mulberry Silk',
      motifs: 'Yarong temple triangles & delicate floral butis',
      occasion: 'Ningol Chakouba · Bridal Ceremonies',
    },
    men: {
      title: 'Pheijom Dhoti, Kurta & Lengyan Stole',
      fabric: 'Crisp Handloom Cotton-Silk',
      motifs: 'Traditional temple-step border',
      occasion: 'Cultural Celebrations · Weddings',
    },
    catalogKeywords: ['Handloom', 'Cotton', 'Silk', 'Stole'],
  },
  {
    id: 'nagaland',
    name: 'Nagaland',
    region: 'Northeast',
    cluster: 'Kohima · Mokokchung',
    tagline: 'Warrior-Stripe Chakhesang & Ao Naga Shawls',
    story:
      'Every Naga shawl is a woven chronicle of heritage and honor, crafted on backstrap looms in bold crimson, obsidian, and ivory geometric bands.',
    giTags: ['Chakhesang Shawl (GI)'],
    swatches: ['#991B1B', '#111827', '#FAF7F2', '#0EA5E9'],
    mapCoords: { x: 86, y: 36 },
    women: {
      title: 'Woven Mechala Wrap Skirt & Ceremonial Shawl',
      fabric: 'Heavy Handspun Cotton & Merino Wool',
      motifs: 'Spearhead diamonds, cowrie-inspired bands & crimson stripes',
      occasion: 'Hornbill Festival · Winter Heritage Wear',
    },
    men: {
      title: 'Tsungkotepsu Warrior Shawl & Woven Waistcoat',
      fabric: 'Handwoven Cotton & Wool',
      motifs: 'Symbolic geometric bands in black, white & red',
      occasion: 'Cultural Ceremonies · Winter Evenings',
    },
    catalogKeywords: ['Stole', 'Shawl', 'Pashmina', 'Doshaala'],
  },
  {
    id: 'punjab',
    name: 'Punjab',
    region: 'North',
    cluster: 'Patiala · Amritsar',
    tagline: 'Hand-Darned Phulkari & Patiala Shahi Couture',
    story:
      'Celebrating harvest joy and heirloom trousseau craft, Punjabi artisans embroider vibrant silk floss across handspun khaddar in dense Bagh patterns.',
    giTags: ['Phulkari Embroidery (GI)'],
    swatches: ['#E11D48', '#F59E0B', '#059669', '#4338CA'],
    mapCoords: { x: 32, y: 23 },
    women: {
      title: 'Patiala Salwar Suit with Chope Phulkari Dupatta',
      fabric: 'Raw Silk, Crepe & Handspun Khaddar',
      motifs: 'Geometric Bagh diamonds in pat silk floss',
      occasion: 'Lohri · Anand Karaj · Mehndi',
    },
    men: {
      title: 'Kurta-Pajama with Phulkari Nehru Jacket & Turban',
      fabric: 'Brocade, Linen & Raw Silk',
      motifs: 'Hand-embroidered collar & pleated Patiala pagri',
      occasion: 'Sangeet · Baisakhi · Baraat',
    },
    catalogKeywords: ['Dupatta', 'Kurta', 'Anarkali', 'Sharara'],
  },
  {
    id: 'kashmir',
    name: 'Jammu & Kashmir',
    region: 'North',
    cluster: 'Srinagar · Kanihama',
    tagline: 'Kani & Sozni Pashmina · Tilla Velvet Pheran',
    story:
      'Combed from high-altitude Changthangi goats and woven with wooden kani bobbins, Kashmiri Pashmina is the pinnacle of winter couture warmth.',
    giTags: ['Kashmir Pashmina (GI)', 'Kani Shawl (GI)', 'Sozni Craft (GI)'],
    swatches: ['#1E3A8A', '#881337', '#D4AF37', '#F5EDE4'],
    mapCoords: { x: 34, y: 12 },
    women: {
      title: 'Tilla-Embroidered Velvet Pheran & Sozni Pashmina',
      fabric: '100% Handspun Ladakhi Pashmina & Silk Velvet',
      motifs: 'Chinar leaves, paisley badam & metallic tilla cuffs',
      occasion: 'Winter Weddings · Royal Gifting',
    },
    men: {
      title: 'Woollen Pheran & Kani Jamawar Doshala',
      fabric: 'Pure Pashmina & Merino Wool',
      motifs: 'All-over woven kani floral tapestry',
      occasion: 'Winter Baraat · Heritage Collections',
    },
    catalogKeywords: ['Pashmina', 'Kashmiri', 'Midnight', 'Stole', 'Doshaala'],
  },
  {
    id: 'himachal-pradesh',
    name: 'Himachal Pradesh',
    region: 'North',
    cluster: 'Kullu · Kinnaur · Chamba',
    tagline: 'Geometric Kullu & Kinnauri Shawls · Chamba Rumal',
    story:
      'Highland weavers of Kullu and Kinnaur blend warm Himalayan wool with vibrant geometric border patterns, alongside Chamba’s miniature silk needlework.',
    giTags: ['Kullu Shawl (GI)', 'Kinnauri Shawl (GI)', 'Chamba Rumal (GI)'],
    swatches: ['#B91C1C', '#F59E0B', '#047857', '#FAF7F2'],
    mapCoords: { x: 38, y: 20 },
    women: {
      title: 'Pattu Woollen Drape & Kinnauri Bordered Shawl',
      fabric: 'Pure Merino, Angora & Yak Wool',
      motifs: 'Symbolic Tibetan-Himalayan geometric bands',
      occasion: 'Winter Celebrations · Mountain Retreats',
    },
    men: {
      title: 'Himachali Topi, Woollen Bandhgala & Kullu Stole',
      fabric: 'Tweed Wool & Handspun Pashmina Blend',
      motifs: 'Multicolor patterned border across velvet cap & stole',
      occasion: 'Winter Weddings · Cultural Gatherings',
    },
    catalogKeywords: ['Stole', 'Pashmina', 'Bandhgala'],
  },
  {
    id: 'madhya-pradesh',
    name: 'Madhya Pradesh',
    region: 'Central',
    cluster: 'Chanderi · Maheshwar',
    tagline: 'Gossamer Chanderi Tissue & Maheshwari Borders',
    story:
      'Revived under Ahilyabai Holkar and Scindia patronage, Chanderi and Maheshwari looms weave silk-cotton blends as light as morning mist.',
    giTags: ['Chanderi Fabric (GI)', 'Maheshwari Saree (GI)'],
    swatches: ['#F43F5E', '#FDE68A', '#881337', '#0D9488'],
    mapCoords: { x: 41, y: 48 },
    women: {
      title: 'Chanderi Tissue Anarkali & Maheshwari Saree',
      fabric: 'Silk-by-Silk & Silk-Cotton Chanderi',
      motifs: 'Ashrafi gold coins, Narmada wave & fort-wall borders',
      occasion: 'Daytime Ceremonies · Festive Brunches',
    },
    men: {
      title: 'Chanderi Zari-Trimmed Kurta & Bundi',
      fabric: 'Chanderi Silk-Cotton',
      motifs: 'Subtle woven coin butis & reversible borders',
      occasion: 'Haldi · Summer Weddings',
    },
    catalogKeywords: ['Chanderi', 'Tissue', 'Anarkali', 'Kurta'],
  },
];
