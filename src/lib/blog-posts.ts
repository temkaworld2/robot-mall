export type BlogContentBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "image"; src: string; alt: string };

type LocalizedBlogContent = {
  title: string;
  excerpt: string;
  content: BlogContentBlock[];
};

export type BlogPost = {
  slug: string;
  publishedAt: string;
  coverImage: string;
  title: string;
  excerpt: string;
  content: BlogContentBlock[];
};

type BlogPostSource = {
  slug: string;
  publishedAt: string;
  coverImage: string;
  mn: LocalizedBlogContent;
  en: LocalizedBlogContent;
};

const blogPosts: BlogPostSource[] = [
  {
    slug: "home-cleaning-5-tips",
    publishedAt: "2026-12-01",
    coverImage: "https://cdn.zochil.shop/b1505047-4869-4d2e-aee3-3bd2a1a6b148.jpg",
    mn: {
      title: "Гэрээ цэвэрлэх хялбар 5 зөвлөмж",
      excerpt: "Гэр цэвэрлэх ажлыг илүү хялбар, хурдан болгох өдөр тутмын таван ухаалаг зөвлөмж.",
      content: [
        { type: "heading", text: "Гэр цэвэрлэх ажлыг хөнгөвчлөх 5 ухаалаг зөвлөмж" },
        { type: "paragraph", text: "Өдөр бүрийн амьдралд гэр орноо цэвэрхэн, тухтай байлгах нь бидний сэтгэл санаа, эрүүл мэндэд маш чухал нөлөөтэй. Завгүй амьдралын хэмнэлд бүх булан тохойг тогтмол цэвэрлэхэд зөв хуваарь, зөв хэрэгсэл хамгийн их тусална." },
        { type: "heading", text: "1. Цэвэрлэгээний хуваарь гаргаарай" },
        { type: "paragraph", text: "Гэрээ нэг дор бүхлээр нь цэвэрлэх нь ядрааж, их цаг авдаг. Харин өрөө болон ажлуудаа өдрүүдээр хуваарилбал цэвэрлэгээ дарамт биш, тогтсон зуршил болно." },
        { type: "list", items: ["Даваа гарагт гал тогоогоо цэвэрлэх", "Мягмар гарагт ариун цэврийн өрөөгөө цэвэрлэх", "Лхагва гарагт унтлагын өрөөгөө цэгцлэх"] },
        { type: "heading", text: "2. Хамгийн их бохирддог хэсгүүдэд анхаар" },
        { type: "paragraph", text: "Хаалганы бариул, гэрлийн унтраалга, толь, гал тогооны плитка, угаалтуур зэрэг байнга хүрдэг хэсгүүдийг тогтмол арчих нь гэрийг бүхэлд нь цэвэрхэн харагдуулдаг." },
        { type: "heading", text: "3. Технологийг ашигла" },
        { type: "paragraph", text: "Робот тоос сорогч, олон үйлдэлт шал угаагч, цонх угаагч робот зэрэг ухаалаг төхөөрөмжүүд өдөр тутмын гар ажиллагааг багасгаж, таны цагийг хэмнэнэ." },
        { type: "heading", text: "4. Зөв хэрэгслээ сонго" },
        { type: "list", items: ["Олон үйлдэлтэй микрофайбер алчуур", "Тохирсон зориулалтын цэвэрлэгээний бодис", "Шал болон гадаргууд тохирсон ухаалаг төхөөрөмж"] },
        { type: "heading", text: "5. Өдөр бүр тавхан минут зарцуул" },
        { type: "paragraph", text: "Ширээ, тавцангаа арчих, хуримтлагдсан зүйлээ хураах зэрэг жижиг ажлыг өдөр бүр хийх нь их цэвэрлэгээний ачааллыг эрс багасгана. Тасралтгүй багахан дадал бол цэвэр, амар амьдралын нууц юм." },
      ],
    },
    en: {
      title: "5 easy tips for cleaning your home",
      excerpt: "Five practical habits that make everyday home cleaning quicker and easier.",
      content: [
        { type: "heading", text: "Five smarter ways to make cleaning easier" },
        { type: "paragraph", text: "A clean and comfortable home supports both wellbeing and health. With a busy schedule, a simple routine and the right tools make all the difference." },
        { type: "heading", text: "1. Create a cleaning schedule" },
        { type: "paragraph", text: "Divide rooms and tasks across the week instead of cleaning everything at once. A schedule turns cleaning into a manageable habit." },
        { type: "list", items: ["Kitchen on Monday", "Bathroom on Tuesday", "Bedroom on Wednesday"] },
        { type: "heading", text: "2. Focus on high-touch areas" },
        { type: "paragraph", text: "Regularly wipe door handles, switches, mirrors, kitchen surfaces, and sinks to keep the whole home feeling fresh." },
        { type: "heading", text: "3. Use smart technology" },
        { type: "paragraph", text: "Robot vacuums, multi-function floor washers, and window-cleaning robots reduce repetitive work and give you more time." },
        { type: "heading", text: "4. Choose the right tools" },
        { type: "list", items: ["Multi-purpose microfiber cloths", "Surface-appropriate cleaning products", "Smart devices suited to your floors"] },
        { type: "heading", text: "5. Spend five minutes every day" },
        { type: "paragraph", text: "Small daily tasks prevent clutter from building up. Consistency is the simplest route to an easier, cleaner home." },
      ],
    },
  },
  {
    slug: "pw11-promax-vs-th9",
    publishedAt: "2026-12-01",
    coverImage: "https://cdn.zochil.shop/81add540-0e99-4201-977c-ae672b1af936.jpg",
    mn: {
      title: "PW11 Pro Max, TH9 хоёр юугаараа өөр вэ?",
      excerpt: "Keina PW11 Pro Max болон TOHOME TH9 шал угаагч тоос сорогчийн үндсэн ялгаа, хэрэглээний онцлог.",
      content: [
        { type: "paragraph", text: "PW11 Pro Max нь Keina брэндийн олон үйлдэлт утасгүй тоос сорогч бөгөөд таван төрлийн цэвэрлэгээг нэг төхөөрөмжид багтаасан шийдэл юм." },
        { type: "heading", text: "PW11 Pro Max-ийн боломжууд" },
        { type: "list", items: ["Шалыг угааж, хуурай болон шингэн хаягдлыг давхар сорно", "Нэмэлт хошуугаар хуурай тоос сорогч болгон ашиглана", "Буйдан, матрас, тавилга, хөшиг болон нарийн буланг цэвэрлэнэ", "Алчуураа өөрөө цэвэрлэж, хатаана", "180 хэм хэвтэж нам дор хэсэгт ажиллана"] },
        { type: "paragraph", text: "Дан хуурай сорох үед 33,000 Па, шал угааж сорох үед 18,000 Па хүчтэй бөгөөд 460W мотортой." },
        { type: "heading", text: "TOHOME TH9-ийн онцлог" },
        { type: "paragraph", text: "TH9 нь хөнгөн, авсаархан хийцтэй шал угааж, сорох зориулалтын төхөөрөмж. Хивс, дрож, паркет, плита зэрэг олон гадаргуу дээр ажиллаж, усны гаралтаа тохируулан хуурай сорох боломжтой." },
        { type: "heading", text: "Алийг нь сонгох вэ?" },
        { type: "paragraph", text: "Олон төрлийн хошуу, илүү хүчтэй соролт, бүрэн цэвэрлэгээ хүсвэл PW11 Pro Max тохиромжтой. Харин хөнгөн, зөвхөн шалны өдөр тутмын цэвэрлэгээнд төвлөрсөн төхөөрөмж хүсвэл TH9 илүү энгийн сонголт болно." },
      ],
    },
    en: {
      title: "What is the difference between PW11 Pro Max and TH9?",
      excerpt: "A practical comparison of the Keina PW11 Pro Max and TOHOME TH9 floor cleaners.",
      content: [
        { type: "paragraph", text: "The Keina PW11 Pro Max combines five cleaning functions in one cordless device, while the TOHOME TH9 focuses on lightweight everyday floor care." },
        { type: "heading", text: "PW11 Pro Max highlights" },
        { type: "list", items: ["Washes floors and collects wet or dry debris", "Converts into a dry cordless vacuum", "Includes tools for sofas, mattresses, furniture, curtains, and corners", "Self-cleans and dries its rollers", "Reclines 180 degrees for low spaces"] },
        { type: "paragraph", text: "It delivers up to 33,000 Pa in dry mode and 18,000 Pa while washing, powered by a 460W motor." },
        { type: "heading", text: "TOHOME TH9 highlights" },
        { type: "paragraph", text: "The TH9 is lighter and simpler, designed for washing and vacuuming carpets, parquet, tile, and other everyday floor surfaces." },
        { type: "heading", text: "Which one should you choose?" },
        { type: "paragraph", text: "Choose the PW11 Pro Max for more attachments and versatile deep cleaning. Choose the TH9 for straightforward, lightweight daily floor care." },
      ],
    },
  },
  {
    slug: "benefits-of-robot-vacuum",
    publishedAt: "2026-12-01",
    coverImage: "https://cdn.zochil.shop/12125521-a654-45ff-a46f-add3fb9d3857.jpg",
    mn: {
      title: "Робот тоос сорогчтой болсноор ямар ашиг тустай вэ?",
      excerpt: "Робот тоос сорогч өдөр тутмын цэвэрлэгээг хэрхэн хөнгөвчилж, таны цагийг хэмнэдэг тухай.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/be241d27-0b7b-43eb-ba13-62d9c34eb400_t500.png", alt: "Робот тоос сорогчийн хэрэглээ" },
        { type: "paragraph", text: "Робот тоос сорогч нь бүх төрлийн шал болон хивсний тоос шороог бие даан цэвэрлэх ухаалаг төхөөрөмж юм. Түүний гол давуу тал нь гэрийн өдөр тутмын ажлыг хөнгөвчилж, эзний оролцоог багасгадагт оршино." },
        { type: "heading", text: "1. Хэрэглэхэд хялбар" },
        { type: "paragraph", text: "Төхөөрөмж өрөөний зайг мэдэрч, замын зураглалаа өөрөө тооцоолон ажилладаг. Цэвэрлэгээ эхлүүлэхэд хэдхэн үйлдэл хангалттай." },
        { type: "heading", text: "2. Олон ажлыг автоматжуулна" },
        { type: "paragraph", text: "Орчин үеийн робот цэвэрлэгчид орон зайг санах, тоосоо юүлэх, цэнэг дуусахад суурь руугаа буцах, гар утасны апп-аар удирдуулах зэрэг олон боломжтой." },
        { type: "heading", text: "3. Таны цагийг хэмнэнэ" },
        { type: "paragraph", text: "Робот ажиллаж байх үед та заавал хамт байх шаардлагагүй. Ажиллах, амрах, гэр бүлдээ цаг гаргах зуур цэвэрлэгээ автоматаар хийгдэнэ." },
        { type: "heading", text: "4. Олон гадаргуу дээр ажиллана" },
        { type: "paragraph", text: "Хивс, модон шал, хулдаас, плита зэрэг гадаргуу хооронд шилжин ажиллаж, мэдрэгчээрээ бохирдлын хэмжээг тодорхойлно." },
        { type: "heading", text: "5. Хил хязгаарыг тохируулна" },
        { type: "paragraph", text: "Апп дотор виртуал хана, хориглосон бүс үүсгэж, хүүхэд эсвэл тэжээвэр амьтны байгаа хэсэг рүү оруулахгүйгээр цэвэрлэж болно." },
      ],
    },
    en: {
      title: "What are the benefits of owning a robot vacuum?",
      excerpt: "How a robot vacuum simplifies daily cleaning and gives you more time.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/be241d27-0b7b-43eb-ba13-62d9c34eb400_t500.png", alt: "Robot vacuum benefits" },
        { type: "paragraph", text: "A robot vacuum independently cleans dust and debris from floors and carpets. Its greatest advantage is reducing repetitive household work." },
        { type: "heading", text: "1. Easy to use" },
        { type: "paragraph", text: "Built-in sensors map the room and plan an efficient route with very little setup." },
        { type: "heading", text: "2. Smart and efficient" },
        { type: "paragraph", text: "Modern models remember spaces, return to charge, empty dust automatically, and can be controlled from a phone." },
        { type: "heading", text: "3. Saves time" },
        { type: "paragraph", text: "Cleaning continues while you work, relax, or spend time with family." },
        { type: "heading", text: "4. Works across surfaces" },
        { type: "paragraph", text: "Robot vacuums move between carpet, wood, vinyl, and tile while adapting to different levels of dirt." },
        { type: "heading", text: "5. Custom boundaries" },
        { type: "paragraph", text: "Virtual walls and restricted zones keep the robot away from play areas, pets, or delicate spaces." },
      ],
    },
  },
  {
    slug: "what-is-nanofiber",
    publishedAt: "2026-12-01",
    coverImage: "https://cdn.zochil.shop/8908a820-04d6-428e-a9d8-4f4204ad3868.png",
    mn: {
      title: "Nanofiber даавуу гэж юу вэ?",
      excerpt: "Нанотехнологийн цэвэрлэгээний даавууны бүтэц, давуу тал, хэрэглээний талаар.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/6eb4b84d-9d3e-42e4-88d4-745c749b94b2_t500.png", alt: "Nanofiber даавуу" },
        { type: "paragraph", text: "Mopa® 580 олон үйлдэлт шал угаагчийн цэвэрлэгээ болон өнгөлгөөний алчуурыг nanofiber даавуугаар хийдэг." },
        { type: "heading", text: "Нанофиберийн онцлог" },
        { type: "paragraph", text: "Nanofiber нь нано технологиор хийсэн маш нарийн ширхэгтэй цэвэрлэгээний материал. Бага зэрэг наалдамхай бүтэц нь тоос, шороо, асгарсан шингэнийг тараахгүйгээр соронз мэт татаж шингээнэ." },
        { type: "image", src: "https://cdn.zochil.shop/43c8c416-ed8f-4968-98fd-c31877172e62_t500.png", alt: "Нанофиберийн нарийн ширхэг" },
        { type: "paragraph", text: "Нанофибер нь ашигласан полимер, дизайнаасаа хамааран ихэвчлэн 50–500 нанометрийн диаметртэй утаснуудаас бүрддэг. Шил, мод, плита зэрэг хатуу гадаргууг цэвэрлэхэд тохиромжтой." },
        { type: "heading", text: "Удаан ашиглах боломж" },
        { type: "paragraph", text: "Гаднах шүүлтүүрийн давхарга нь тоос, шороог гадаргуу дээр барьж, дотоод давхаргыг бөглөрөхөөс хамгаалдаг. Ингэснээр энгийн даавуунаас удаан ашиглагдаж, урт хугацаанд зардал хэмнэнэ." },
      ],
    },
    en: {
      title: "What is nanofiber fabric?",
      excerpt: "A closer look at the structure, performance, and uses of nanofiber cleaning cloth.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/6eb4b84d-9d3e-42e4-88d4-745c749b94b2_t500.png", alt: "Nanofiber cloth" },
        { type: "paragraph", text: "The cleaning and polishing pads used by the Mopa® 580 floor washer are made with nanofiber fabric." },
        { type: "heading", text: "How nanofiber works" },
        { type: "paragraph", text: "Nanofiber is made from extremely fine fibers. Its slightly adhesive structure captures dust, dirt, and spills instead of pushing them across the surface." },
        { type: "image", src: "https://cdn.zochil.shop/43c8c416-ed8f-4968-98fd-c31877172e62_t500.png", alt: "Fine nanofiber structure" },
        { type: "paragraph", text: "Typical fibers measure only 50–500 nanometers in diameter and work well on glass, wood, tile, and other hard surfaces." },
        { type: "heading", text: "Made to last" },
        { type: "paragraph", text: "Its outer filtration layer holds debris at the surface and protects inner layers from clogging, extending useful life and reducing replacement costs." },
      ],
    },
  },
  {
    slug: "why-cleaning-products-matter",
    publishedAt: "2026-12-01",
    coverImage: "https://cdn.zochil.shop/d53caec4-882c-43b0-9930-16fe6c6b2a65.png",
    mn: {
      title: "Цэвэрлэгээний бүтээгдэхүүн өдөр тутмын амьдралд ямар ач холбогдолтой вэ?",
      excerpt: "Цэвэрлэгээний бодисын нийтлэг найрлага, зөв хэрэглээ, аюулгүй сонголтын тухай.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/e222577a-157a-4000-a392-6d841dfbaee9_t500.png", alt: "Цэвэрлэгээний бүтээгдэхүүн" },
        { type: "paragraph", text: "Цэвэрлэгээний бүтээгдэхүүн нь гэр, сургууль, оффист эрүүл орчин бүрдүүлэхэд чухал үүрэгтэй. Тоос шороо, нян бактери, мөөгөнцөр болон харшил үүсгэгчийг бууруулж, эд хөрөнгөө зөв арчлахад тусалдаг." },
        { type: "heading", text: "Түгээмэл найрлага" },
        { type: "list", items: ["Хүчил — хатуу усны үлдэгдэл, зэвний толбыг арилгахад ашиглана", "Шүлт — тослог бохирыг үрэлт багатай арилгахад үр дүнтэй", "Цайруулагч — гадаргуу, сав суулганы толбыг арилгахад хэрэглэнэ", "Ариутгагч — нянгийн тоо болон үнэр үүсгэгч бичил биетийг бууруулна", "Спиртийн уусгагч — тослог бохирыг арилгаж, өнгөлгөөнд ашиглагдана"] },
        { type: "heading", text: "Аюулгүй хэрэглээ" },
        { type: "paragraph", text: "Бодисын тунг хэтрүүлбэл харшил, астма үүсгэх, нүд, хамар, арьсыг цочроох эрсдэлтэй. Бүтээгдэхүүний найрлага, анхааруулга, хэрэглэх зааврыг үргэлж уншиж, гадаргууд тохирсон хэмжээгээр хэрэглээрэй." },
      ],
    },
    en: {
      title: "Why do cleaning products matter in everyday life?",
      excerpt: "Common cleaning ingredients, safe use, and how to make a better choice.",
      content: [
        { type: "image", src: "https://cdn.zochil.shop/e222577a-157a-4000-a392-6d841dfbaee9_t500.png", alt: "Household cleaning products" },
        { type: "paragraph", text: "Cleaning products help create healthier homes, schools, and offices by reducing dirt, bacteria, mold, and allergens while protecting our belongings." },
        { type: "heading", text: "Common ingredients" },
        { type: "list", items: ["Acids remove hard-water deposits and rust", "Alkalis break down oily dirt", "Bleaches remove stains", "Disinfectants reduce microorganisms and odors", "Alcohol solvents remove grease and support polishing"] },
        { type: "heading", text: "Use products safely" },
        { type: "paragraph", text: "Overuse may irritate the eyes, skin, and respiratory system. Always read ingredients and instructions, follow dosage guidance, and choose a product suited to the surface." },
      ],
    },
  },
];

function localizePost(post: BlogPostSource, locale: string): BlogPost {
  const localized = locale === "en" ? post.en : post.mn;
  return { slug: post.slug, publishedAt: post.publishedAt, coverImage: post.coverImage, ...localized };
}

export function getBlogPosts(locale: string): BlogPost[] {
  return blogPosts.map((post) => localizePost(post, locale));
}

export function getBlogPost(locale: string, slug: string): BlogPost | undefined {
  const post = blogPosts.find((item) => item.slug === slug);
  return post ? localizePost(post, locale) : undefined;
}

export function getBlogPostSlugs() {
  return blogPosts.map((post) => post.slug);
}

export function formatBlogDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "mn-MN", { year: "numeric", month: "long", day: "numeric" }).format(new Date(`${date}T00:00:00Z`));
}
