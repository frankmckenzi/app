import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generateRecommendations, getRecommendations, getPlants, setAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";

export default function Recommendations() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [plantsMap, setPlantsMap] = useState({});

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchRecommendations();
    }
  }, [token, projectId]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await getRecommendations(projectId);
      setRecommendations(response.data);
      await fetchPlants(response.data.items);
    } catch (error) {
      console.log("No recommendations yet");
    } finally {
      setLoading(false);
    }
  };

  const fetchPlants = async (items) => {
    try {
      const plantIds = items.map(item => item.plant_id);
      const response = await getPlants();
      const plants = response.data;
      const map = {};
      plants.forEach(plant => {
        map[plant.id] = plant;
      });
      setPlantsMap(map);
    } catch (error) {
      console.error("Error fetching plants:", error);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await generateRecommendations(projectId);
      setRecommendations(response.data);
      await fetchPlants(response.data.items);
      toast.success("Рекомендации успешно сгенерированы");
    } catch (error) {
      toast.error("Ошибка генерации рекомендаций");
    } finally {
      setGenerating(false);
    }
  };

  const handleContinue = () => {
    navigate(`/projects/${projectId}/plan`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center">
        <div className="text-[#5A5A5A]">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      {/* Header */}
      <div className="border-b border-[#E5E5E0] bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
          <Link to="/dashboard" className="text-[#5A5A5A] hover:text-[#1A1A1A] transition-colors">
            ← Назад к проектам
          </Link>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1A1A1A] mt-4">
            AI-Рекомендации
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12" data-testid="recommendations-page">
        {!recommendations ? (
          <Card className="border-[#E5E5E0]">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Sparkles className="w-16 h-16 text-[#DFFF00] mb-6" strokeWidth={1.5} />
              <CardTitle className="font-['Playfair_Display'] text-2xl text-[#1A1A1A] mb-4">
                Готовы получить рекомендации?
              </CardTitle>
              <CardDescription className="text-center max-w-md mb-8">
                Наш AI проанализирует условия вашего участка и подберет лучшие растения
              </CardDescription>
              <Button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full px-8 py-6 font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] transition-all duration-300"
                data-testid="generate-btn"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Генерировать
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A]">
                Рекомендованные растения
              </h2>
              <div className="flex gap-4">
                <Button
                  onClick={handleGenerate}
                  disabled={generating}
                  variant="outline"
                  className="border-[#E5E5E0] rounded-full"
                >
                  Перегенерировать
                </Button>
                <Button
                  onClick={handleContinue}
                  className="bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full px-6 transition-all duration-300"
                  data-testid="continue-to-plan-btn"
                >
                  Продолжить
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {recommendations.items.map((item, index) => {
                const plant = plantsMap[item.plant_id];
                return (
                  <Card
                    key={index}
                    className="border-[#E5E5E0] hover:shadow-lg transition-all duration-300"
                    data-testid={`recommendation-${index}`}
                  >
                    <CardHeader>
                      <CardTitle className="font-['Playfair_Display'] text-xl text-[#1A1A1A] flex items-start justify-between">
                        <span>
                          {plant?.name_ru || item.plant_id}
                          <span className="text-sm text-[#5A5A5A] font-normal ml-2">
                            ({plant?.name_latin})
                          </span>
                        </span>
                        <span className="text-base font-['Manrope'] bg-[#DFFF00] text-[#2F4F4F] px-3 py-1 rounded-full">
                          {item.qty} шт.
                        </span>
                      </CardTitle>
                      {plant && (
                        <CardDescription className="text-[#5A5A5A]">
                          {plant.type === "tree" && "Дерево"}
                          {plant.type === "shrub" && "Кустарник"}
                          {plant.type === "perennial" && "Многолетник"}
                          {plant.height_m && ` • Высота: ${plant.height_m} м`}
                          {plant.price && ` • ${plant.price.toLocaleString()} KZT`}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-[#1A1A1A] mb-2">Почему подходит:</h4>
                        <p className="text-[#5A5A5A] leading-relaxed">{item.reason}</p>
                      </div>
                      {item.placement_hint && (
                        <div className="bg-[#F5F5F0] rounded-lg p-4">
                          <p className="text-sm text-[#5A5A5A]">
                            <span className="font-medium">Размещение:</span> {item.placement_hint}
                          </p>
                        </div>
                      )}
                      {plant && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {plant.sun_requirement && (
                            <span className="text-xs bg-white border border-[#E5E5E0] px-3 py-1 rounded-full text-[#5A5A5A]">
                              {plant.sun_requirement}
                            </span>
                          )}
                          {plant.care_level && (
                            <span className="text-xs bg-white border border-[#E5E5E0] px-3 py-1 rounded-full text-[#5A5A5A]">
                              Уход: {plant.care_level}
                            </span>
                          )}
                          {plant.evergreen && (
                            <span className="text-xs bg-[#2F4F4F] text-white px-3 py-1 rounded-full">
                              Вечнозеленое
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
