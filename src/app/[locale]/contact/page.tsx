import type { Metadata } from "next";
import { Clock3, Headphones, Mail, MapPin, PackageCheck, Phone, ShoppingBag } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { Link } from "@/i18n/routing";

const topicKeys = ["product", "delivery", "service"] as const;
type TopicKey = (typeof topicKeys)[number];

const copy = {
  mn: {
    eyebrow: "ROBOT MALL",
    title: "Бидэнтэй холбогдох",
    lead: "Танд тохирох ухаалаг технологийн шийдлийг хамтдаа олъё.",
    infoEyebrow: "ХОЛБОО БАРИХ МЭДЭЭЛЭЛ",
    infoTitle: "Танд хэрэгтэй мэдээлэл нэг дор.",
    infoLead: "Бүтээгдэхүүний сонголт, захиалга, хүргэлт болон засвар үйлчилгээний талаар манай багтай холбогдоорой.",
    phone: "Утас",
    phoneValue: "7533-0909",
    email: "И-мэйл",
    emailValue: "Албан ёсны хаяг баталгаажуулж байна",
    address: "Дэлгүүрийн хаяг",
    addressValue: "Sila Centre, 2-р давхар, ХУД, 19-р хороо, Зайсангийн гудамж",
    hours: "Ажиллах цаг",
    hoursValue: "Өдөр бүр 10:00–19:00",
    formEyebrow: "ХҮСЭЛТ ИЛГЭЭХ",
    formTitle: "Бидэнд хэрэгцээгээ хэлээрэй.",
    formLead: "Мэдээллээ үнэн зөв бөглөвөл таны хүсэлтийг тохирох чиглэлээр бэлтгэхэд хялбар болно.",
    form: {
      name: "Нэр",
      phone: "Утасны дугаар",
      email: "И-мэйл",
      organization: "Байгууллага",
      optional: "заавал биш",
      topic: "Сэдэв",
      message: "Таны мессеж",
      submit: "Хүсэлт илгээх",
      required: "Энэ талбарыг бөглөнө үү.",
      invalidEmail: "И-мэйл хаягаа зөв оруулна уу.",
      invalidPhone: "Утасны дугаараа зөв оруулна уу.",
      unavailable: "Цахим хүсэлт хүлээн авах үйлчилгээ одоогоор холбогдоогүй байна. Хүсэлтээ 7533-0909 дугаарт өгнө үү.",
      topics: {
        product: "Бүтээгдэхүүний зөвлөгөө",
        delivery: "Хүргэлт, захиалга",
        service: "Засвар, үйлчилгээ",
        other: "Бусад",
      },
    },
    locationEyebrow: "БАЙРШИЛ",
    locationTitle: "Манай дэлгүүрт зочлоорой",
    locationLead: "Ухаалаг төхөөрөмжүүдтэй танилцаж, сонголтын зөвлөгөө авах боломжтой.",
    mapTitle: "ROBOT MALL — Sila Centre байршил",
    mapAction: "Газрын зураг нээх",
    helpEyebrow: "ТАНД ЮУГААР ТУСЛАХ ВЭ?",
    helpTitle: "Хэрэгцээндээ тохирох сэдвийг сонгоорой.",
    help: {
      product: ["Бүтээгдэхүүний зөвлөгөө", "Гэр, оффист тохирох төхөөрөмжөө сонгох"],
      delivery: ["Хүргэлт, захиалга", "Захиалга болон хүргэлтийн талаар лавлах"],
      service: ["Засвар, үйлчилгээ", "Баталгаа, оношилгоо, засварын зөвлөгөө"],
    },
  },
  en: {
    eyebrow: "ROBOT MALL",
    title: "Contact Us",
    lead: "Let’s find the right smart technology solution for you.",
    infoEyebrow: "CONTACT INFORMATION",
    infoTitle: "Everything you need in one place.",
    infoLead: "Contact our team about product selection, orders, delivery, and technical service.",
    phone: "Phone",
    phoneValue: "7533-0909",
    email: "Email",
    emailValue: "Official address awaiting confirmation",
    address: "Store address",
    addressValue: "Sila Centre, 2nd floor, Khan-Uul District, 19th khoroo, Zaisan Street",
    hours: "Business hours",
    hoursValue: "Daily 10:00–19:00",
    formEyebrow: "SEND AN INQUIRY",
    formTitle: "Tell us what you need.",
    formLead: "Accurate details help prepare your inquiry for the right team.",
    form: {
      name: "Name",
      phone: "Phone number",
      email: "Email",
      organization: "Organization",
      optional: "optional",
      topic: "Topic",
      message: "Your message",
      submit: "Send inquiry",
      required: "Please complete this field.",
      invalidEmail: "Enter a valid email address.",
      invalidPhone: "Enter a valid phone number.",
      unavailable: "Online inquiry delivery is not connected yet. Please call 7533-0909 to submit your request.",
      topics: {
        product: "Product advice",
        delivery: "Delivery and orders",
        service: "Repair and service",
        other: "Other",
      },
    },
    locationEyebrow: "LOCATION",
    locationTitle: "Visit our store",
    locationLead: "Explore smart devices and get help choosing the right solution.",
    mapTitle: "ROBOT MALL — Sila Centre location",
    mapAction: "Open in Maps",
    helpEyebrow: "HOW CAN WE HELP?",
    helpTitle: "Choose the topic that matches your needs.",
    help: {
      product: ["Product advice", "Choose the right device for your home or office"],
      delivery: ["Delivery and orders", "Ask about an order or delivery"],
      service: ["Repair and service", "Warranty, diagnostics, and repair guidance"],
    },
  },
} as const;

const mapUrl = "https://www.google.com/maps/search/?api=1&query=Sila+Centre%2C+Zaisan%2C+Ulaanbaatar";
const mapEmbedUrl = "https://www.google.com/maps?q=Sila+Centre%2C+Zaisan%2C+Ulaanbaatar&output=embed";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = locale === "mn" ? copy.mn : copy.en;
  return { title: `${t.title} | ROBOT MALL`, description: t.lead };
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = locale === "mn" ? copy.mn : copy.en;
  const requestedTopic = typeof query.topic === "string" ? query.topic : "product";
  const defaultTopic: TopicKey = topicKeys.includes(requestedTopic as TopicKey) ? requestedTopic as TopicKey : "product";
  const information = [
    { icon: Phone, label: t.phone, value: t.phoneValue, href: "tel:+97675330909" },
    { icon: Mail, label: t.email, value: t.emailValue },
    { icon: MapPin, label: t.address, value: t.addressValue, href: mapUrl, external: true },
    { icon: Clock3, label: t.hours, value: t.hoursValue },
  ];
  const helpItems = [
    { key: "product" as const, icon: ShoppingBag },
    { key: "delivery" as const, icon: PackageCheck },
    { key: "service" as const, icon: Headphones },
  ];

  return (
    <main className="contact-premium">
      <section id="contact-hero" data-scroll-section data-scroll-theme="light" className="contact-premium-section contact-premium-hero">
        <div className="container contact-premium-reveal">
          <p className="contact-premium-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </div>
      </section>

      <section id="contact-details" data-scroll-section data-scroll-theme="light" className="contact-premium-section contact-premium-main">
        <div className="container contact-premium-main-grid">
          <div className="contact-premium-reveal contact-premium-info">
            <p className="contact-premium-eyebrow">{t.infoEyebrow}</p>
            <h2>{t.infoTitle}</h2>
            <p className="contact-premium-copy">{t.infoLead}</p>
            <div className="contact-premium-info-list">
              {information.map(({ icon: Icon, label, value, href, external }) => {
                const content = <><Icon aria-hidden="true" size={20} strokeWidth={1.7} /><span><small>{label}</small><strong>{value}</strong></span></>;
                return href ? (
                  <a key={label} href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className="contact-premium-info-item contact-premium-info-link">{content}</a>
                ) : (
                  <div key={label} className="contact-premium-info-item">{content}</div>
                );
              })}
            </div>
          </div>

          <div className="contact-premium-reveal contact-premium-form-shell">
            <p className="contact-premium-eyebrow">{t.formEyebrow}</p>
            <h2>{t.formTitle}</h2>
            <p className="contact-premium-copy">{t.formLead}</p>
            <ContactForm copy={t.form} defaultTopic={defaultTopic} />
          </div>
        </div>
      </section>

      <section id="contact-location" data-scroll-section data-scroll-theme="light" className="contact-premium-section contact-premium-location-section">
        <div className="container">
          <div className="contact-premium-reveal contact-premium-section-heading">
            <p className="contact-premium-eyebrow">{t.locationEyebrow}</p>
            <h2>{t.locationTitle}</h2>
            <p className="contact-premium-copy">{t.locationLead}</p>
          </div>
          <div className="contact-premium-reveal contact-premium-location">
            <div className="contact-premium-map">
              <iframe src={mapEmbedUrl} title={t.mapTitle} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="contact-premium-location-copy">
              <MapPin aria-hidden="true" size={24} strokeWidth={1.7} />
              <h3>ROBOT MALL / Mamibot showroom</h3>
              <p>{t.addressValue}</p>
              <p>{t.hoursValue}</p>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="contact-premium-map-action">{t.mapAction}</a>
            </div>
          </div>
        </div>
      </section>

      <section id="contact-help" data-scroll-section data-scroll-theme="light" className="contact-premium-section contact-premium-help-section">
        <div className="container">
          <div className="contact-premium-reveal contact-premium-section-heading">
            <p className="contact-premium-eyebrow">{t.helpEyebrow}</p>
            <h2>{t.helpTitle}</h2>
          </div>
          <div className="contact-premium-help-grid">
            {helpItems.map(({ key, icon: Icon }) => (
              <Link key={key} href={`/contact?topic=${key}#contact-form-fields`} className="contact-premium-reveal contact-premium-help-card">
                <Icon aria-hidden="true" size={22} strokeWidth={1.7} />
                <span><strong>{t.help[key][0]}</strong><small>{t.help[key][1]}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
