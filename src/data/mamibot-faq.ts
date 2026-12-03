export type FaqCategoryId = "product" | "service" | "order";

export type MamibotFaqItem = {
  slug: string;
  category: FaqCategoryId;
  question: string;
  answer: string;
};

// Verified against every expanded accordion item at https://mamibot.mn/faq.
export const mamibotFaqItems: ReadonlyArray<MamibotFaqItem> = [
  {
    slug: "wet-cleaning",
    category: "product",
    question: "Робот тоос сорогч чийгтэй цэвэрлэгээ хийдэг үү?",
    answer: "• Робот тоос сорогч нь гадаргууг үл хамааран чийгтэй цэвэрлэгээ хийдэг. Чийгтэй цэвэрлэгээний чийгний түвшинг 4 түвшинд тохируулах боломжтой.",
  },
  {
    slug: "hair-cleaning",
    category: "product",
    question: "Хүн, нохой, муурын үсийг сорох уу?",
    answer: "• Бүхий л үс ноосыг сорох боломжтой. Соролтын түвшинг 3-4 түвшинд тохируулах боломжтой.",
  },
  {
    slug: "cleaning-coverage",
    category: "product",
    question: "100%-ийн цэнэгээрээ хэдэн м2 цэвэрлэх вэ?",
    answer: "150-215м2 талбайг цэвэрлэнэ.",
  },
  {
    slug: "battery-runtime",
    category: "product",
    question: "100%-ийн цэнэгээрээ хэдэн минут ажиллах вэ?",
    answer: "• 55-210 минут ажиллана.",
  },
  {
    slug: "usage-restrictions",
    category: "product",
    question: "Роботонд ямар үйлдлийг хориглох вэ?",
    answer: "• Роботыг гишгэх, робот дээр суух, робот дээр ус асгах, дараалласан олон команд өгөхийг хориглоно.",
  },
  {
    slug: "wifi-connection",
    category: "product",
    question: "Өөрөө явагч робот тоос сорогчийг Wifi-тай хэрхэн холбох вэ?",
    answer: "• Гарын авлага номын зурган зааварчилгааны дагуу холбоно.",
  },
  {
    slug: "cleaning-solution",
    category: "product",
    question: "Өөрөө явагч робот тоос сорогчийн чийгтэй цэвэрлэгээ хийх үед усанд нь цэвэрлэгээний бодис хийж болох уу?",
    answer: "• Цэвэрлэгээний бодис хийх шаардлагагүй. Зөвхөн цэвэршүүлсэн хүйтэн ус хийж ажиллуулна.",
  },
  {
    slug: "warranty-period",
    category: "service",
    question: "Баталгаат хугацаа хэдэн сар вэ?",
    answer: "• Баталгаат хугацаа 6 сар.",
  },
  {
    slug: "repairs-and-parts",
    category: "service",
    question: "Засвар үйлчилгээ болон сэлбэг хэрэгсэл байдаг уу?",
    answer: "• Засвар үйлчилгээ, сэлбэг хэрэгсэл Мамибот Монголиа дэлгүүрээр худалдаалагдана.",
  },
  {
    slug: "order-confirmation",
    category: "order",
    question: "Захиалгыг баталгаажуулах, цуцлах, нөхцөлүүд",
    answer: "• Та захиалга хийснээс хойш 24 цагийн дотор зааврын дагуу төлбөрийг бүрэн шилжүүлсэн байх шаардлагатай. Захиалгын төлбөр 24 цагийн дотор холбогдох дансанд орж ирээгүй тохиолдолд захиалга цуцлагдах болно.",
  },
  {
    slug: "order-payment",
    category: "order",
    question: "Захиалгын төлбөр төлөх",
    answer: "• Захиалга хийж баталгаажуулсны дараа таны и-мэйлээр болон гар утсанд мессежээр захиалгын дугаар, нийт дүн, төлбөр гүйцэтгэх хэлбэр, төлбөр хүлээн авагч байгууллагын нэр, дансны дугаар зэргийг танд хүргэнэ.",
  },
  {
    slug: "delivery-time",
    category: "order",
    question: "Хүргэлт хийх хугацаа",
    answer: "• Mamibot цахим худалдааны систем нь хэрэглэгчийн хийсэн захиалгын төлбөр албан ёсны дансанд тодорхой заавар, хэлбэрийн дагуу хийгдсэн тохиолдолд захиалга албан ёсоор хийгдэж баталгаажсан гэж үзнэ.",
  },
  {
    slug: "delivery-conditions",
    category: "order",
    question: "Хүргэлтийн нөхцлүүд",
    answer: "• Захиалгын үнийн дүн 400 мянган төгрөгөөс дээш тохиолдолд Улаанбаатар хот дотор заагдсан бүчилэлийн дагуу үнэ төлбөргүй хүргэлт хийгдэнэ. Хэрэв хэрэглэгч хүргэлтгүй захиалга хийсэн бол захиалга бэлэн болсон хойно өөрийн биеэр ирж Зайсан хилл цогцолборт байрлах Mamibot Mongoliа шоүрүүм дээрээс авна.",
  },
  {
    slug: "returns-and-exchanges",
    category: "order",
    question: "Бараа бүтээгдэхүүн буцаах, солих журам",
    answer: "• Барааг хүлээн авахдаа таны захиалсан барааны лац, хайрцаг савны бүрэн бүтэн байдлыг заавал шалгаж авна. Та барааг зохих ёсоор хүлээж авснаа хүлээн зөвшөөрч гарын үсэг зурсан тохиолдолд бараа буцаах болон солиулах боломжгүй болно.",
  },
];

export const mamibotFaqCategories: ReadonlyArray<{ id: FaqCategoryId; mn: string; en: string }> = [
  { id: "product", mn: "Бүтээгдэхүүн", en: "Products" },
  { id: "service", mn: "Баталгаа, үйлчилгээ", en: "Warranty & service" },
  { id: "order", mn: "Захиалга, хүргэлт", en: "Orders & delivery" },
];
