import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Leaf, Sparkles, MapPin, FileText } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      {/* Hero Section */}
      <div className="relative h-screen">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1761427248716-38448abeb90c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBtaW5pbWFsaXN0JTIwZ2FyZGVuJTIwbGFuZHNjYXBlJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc2NzQ0MjM1M3ww&ixlib=rb-4.1.0&q=85')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#F9F9F7]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 h-full flex flex-col justify-center">
          <div className="max-w-3xl">
            <h1 className="font-['Playfair_Display'] text-5xl md:text-7xl font-bold text-[#1A1A1A] mb-6 leading-tight">
              GreenMind
            </h1>
            <p className="text-xl md:text-2xl text-[#5A5A5A] mb-8 leading-relaxed">
              AI-приложение для подбора растений и ландшафтного проектирования.
              Создайте идеальный сад с помощью искусственного интеллекта.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth">
                <Button
                  data-testid="get-started-btn"
                  className="bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full px-8 py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  Начать проект
                </Button>
              </Link>
              <Link to="/plants">
                <Button
                  variant="outline"
                  className="bg-white border-[#E5E5E0] text-[#1A1A1A] hover:bg-[#F9F9F7] rounded-full px-8 py-6 text-lg font-medium transition-all duration-300"
                >
                  Каталог растений
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
        <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl font-bold text-[#1A1A1A] mb-16 text-center">
          Как это работает
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white rounded-2xl p-8 border border-[#E5E5E0] shadow-sm hover:shadow-md transition-all duration-300" data-testid="feature-survey">
            <div className="w-16 h-16 bg-[#2F4F4F] rounded-full flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-white" strokeWidth={1.5} />
            </div>
            <h3 className="font-['Playfair_Display'] text-2xl font-semibold text-[#1A1A1A] mb-4">
              Анкета участка
            </h3>
            <p className="text-[#5A5A5A] leading-relaxed">
              Укажите параметры вашего участка: местоположение, площадь, освещение, тип почвы и стиль.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-[#E5E5E0] shadow-sm hover:shadow-md transition-all duration-300" data-testid="feature-ai">
            <div className="w-16 h-16 bg-[#DFFF00] rounded-full flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-[#2F4F4F]" strokeWidth={1.5} />
            </div>
            <h3 className="font-['Playfair_Display'] text-2xl font-semibold text-[#1A1A1A] mb-4">
              AI-рекомендации
            </h3>
            <p className="text-[#5A5A5A] leading-relaxed">
              Искусственный интеллект подберет растения с учетом климата, почвы и ваших предпочтений.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-[#E5E5E0] shadow-sm hover:shadow-md transition-all duration-300" data-testid="feature-plan">
            <div className="w-16 h-16 bg-[#2F4F4F] rounded-full flex items-center justify-center mb-6">
              <Leaf className="w-8 h-8 text-white" strokeWidth={1.5} />
            </div>
            <h3 className="font-['Playfair_Display'] text-2xl font-semibold text-[#1A1A1A] mb-4">
              2D-план
            </h3>
            <p className="text-[#5A5A5A] leading-relaxed">
              Создайте простой план с зонами и размещением растений на вашем участке.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-[#E5E5E0] shadow-sm hover:shadow-md transition-all duration-300" data-testid="feature-export">
            <div className="w-16 h-16 bg-[#DFFF00] rounded-full flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-[#2F4F4F]" strokeWidth={1.5} />
            </div>
            <h3 className="font-['Playfair_Display'] text-2xl font-semibold text-[#1A1A1A] mb-4">
              Экспорт PDF
            </h3>
            <p className="text-[#5A5A5A] leading-relaxed">
              Получите полный отчет с ведомостью растений, сметой и рекомендациями.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
        <div className="bg-[#2F4F4F] rounded-3xl p-12 md:p-16 text-center">
          <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl font-bold text-white mb-6">
            Готовы создать свой идеальный сад?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Начните проектирование уже сегодня с помощью AI-технологий
          </p>
          <Link to="/auth">
            <Button
              className="bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full px-12 py-6 text-lg font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] hover:shadow-[0_0_30px_rgba(223,255,0,0.6)] transition-all duration-300"
            >
              Начать бесплатно
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#E5E5E0] py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center text-[#8A8A8A]">
          <p>&copy; 2025 GreenMind. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
