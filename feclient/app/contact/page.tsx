import { getContact } from "@/components/services/contact.services";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/UI/card";
import { Separator } from "@/components/UI/separator";
import Title from "@/components/UI/title";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

// Brand icons removed from lucide-react v1.x — using inline SVGs instead
const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
  </svg>
);

export default async function ContactPage() {
  const contactData = await getContact();

  return (
    <div className="w-full min-h-screen bg-[#ACCAE1]">
      <div className="w-full h-full bg-[url('/image/bg.png')] bg-cover bg-center bg-no-repeat py-12 px-4 sm:px-6 lg:px-8 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto space-y-10">

          {/* Header / Hero Section */}
          <div className="flex flex-col items-center text-center space-y-5" data-aos="fade-up">

            <Title title="Liên hệ" />
            <p className="text-base sm:text-lg text-slate-600 font-serif leading-relaxed max-w-xl" data-aos="fade-up" data-aos-delay="100">
              Rất vui được kết nối với bạn. Dưới đây là thông tin liên hệ và địa chỉ của chúng tôi.
            </p>
          </div>

          {/* Bố cục Grid cho Thông tin & Bản đồ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

            {/* Cột trái: Thông tin liên hệ */}
            <div className="space-y-6" data-aos="fade-right">
              <Card className="bg-white/90 backdrop-blur-sm border-white/50 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300 rounded-2xl md:rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-serif text-xl text-slate-800">
                    <div className="w-9 h-9 bg-[#ACCAE1]/15 rounded-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-[#6a9ab5]" />
                    </div>
                    Thông tin liên hệ
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">

                  {/* Phone & Email */}
                  <div className="space-y-4">
                    {contactData?.phone && (
                      <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#ACCAE1]/10 transition-colors duration-300 group cursor-default">
                        <div className="p-2.5 bg-[#ACCAE1]/15 rounded-xl group-hover:bg-[#ACCAE1] transition-colors duration-500">
                          <Phone className="w-5 h-5 text-[#6a9ab5] group-hover:text-white transition-colors duration-500" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Điện thoại</p>
                          <p className="text-slate-800 font-medium font-serif">{contactData.phone}</p>
                        </div>
                      </div>
                    )}

                    {contactData?.email && (
                      <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#ACCAE1]/10 transition-colors duration-300 group cursor-default">
                        <div className="p-2.5 bg-[#ACCAE1]/15 rounded-xl group-hover:bg-[#ACCAE1] transition-colors duration-500">
                          <Mail className="w-5 h-5 text-[#6a9ab5] group-hover:text-white transition-colors duration-500" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</p>
                          <p className="text-slate-800 font-medium font-serif">{contactData.email}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <Separator className="bg-[#ACCAE1]/20" />

                  {/* Giờ mở cửa */}
                  {contactData?.openingHours && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 group">
                        <div className="p-2.5 bg-[#ACCAE1]/15 rounded-xl">
                          <Clock className="w-5 h-5 text-[#6a9ab5]" />
                        </div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Giờ hoạt động</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pl-2 text-sm text-slate-600">
                        {contactData.openingHours.weekday && (
                          <div className="bg-[#ACCAE1]/10 p-4 rounded-xl border border-[#ACCAE1]/20 hover:border-[#ACCAE1]/40 hover:bg-[#ACCAE1]/15 transition-all duration-300">
                            <p className="font-semibold text-slate-800 mb-1 font-serif">Ngày thường</p>
                            <p>{contactData.openingHours.weekday}</p>
                          </div>
                        )}
                        {contactData.openingHours.weekend && (
                          <div className="bg-[#ACCAE1]/10 p-4 rounded-xl border border-[#ACCAE1]/20 hover:border-[#ACCAE1]/40 hover:bg-[#ACCAE1]/15 transition-all duration-300">
                            <p className="font-semibold text-slate-800 mb-1 font-serif">Cuối tuần</p>
                            <p>{contactData.openingHours.weekend}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Separator className="bg-[#ACCAE1]/20" />

                  {/* Mạng xã hội */}
                  {contactData?.socials && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Kết nối với chúng tôi</h4>
                      <div className="flex gap-3">
                        {contactData.socials.facebook && (
                          <a
                            href={contactData.socials.facebook}
                            target="_blank"
                            rel="noreferrer"
                            className="w-12 h-12 bg-[#ACCAE1]/15 rounded-full flex items-center justify-center hover:bg-blue-500 hover:scale-110 transition-all duration-300 group"
                          >
                            <FacebookIcon className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors duration-300" />
                          </a>
                        )}
                        {contactData.socials.instagram && (
                          <a
                            href={contactData.socials.instagram}
                            target="_blank"
                            rel="noreferrer"
                            className="w-12 h-12 bg-[#ACCAE1]/15 rounded-full flex items-center justify-center hover:bg-pink-500 hover:scale-110 transition-all duration-300 group"
                          >
                            <InstagramIcon className="w-5 h-5 text-pink-600 group-hover:text-white transition-colors duration-300" />
                          </a>
                        )}
                        {contactData.socials.tiktok && (
                          <a
                            href={contactData.socials.tiktok}
                            target="_blank"
                            rel="noreferrer"
                            className="w-12 h-12 bg-[#ACCAE1]/15 rounded-full flex items-center justify-center hover:bg-slate-800 hover:scale-110 transition-all duration-300 group"
                          >
                            <TikTokIcon className="w-5 h-5 text-slate-800 group-hover:text-white transition-colors duration-300" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Cột phải: Bản đồ nhúng */}
            <div className="h-full min-h-[400px]" data-aos="fade-left">
              <Card className="h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-sm border-white/50 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300 rounded-2xl md:rounded-3xl">
                <CardHeader className="border-b border-[#ACCAE1]/20">
                  <CardTitle className="flex items-center gap-2 font-serif text-xl text-slate-800">
                    <div className="w-9 h-9 bg-[#ACCAE1]/15 rounded-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-[#6a9ab5]" />
                    </div>
                    Vị trí của chúng tôi
                  </CardTitle>
                </CardHeader>
                <div className="flex-1 p-0 relative">
                  {contactData?.mapEmbedUrl ? (
                    <iframe
                      src={contactData.mapEmbedUrl}
                      width="100%"
                      height="100%"
                      style={{ border: 0, minHeight: "400px" }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Bản đồ vị trí"
                      className="absolute inset-0 w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full min-h-[400px] bg-[#ACCAE1]/10 text-slate-500 font-serif">
                      Chưa có thông tin bản đồ
                    </div>
                  )}
                </div>
              </Card>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}