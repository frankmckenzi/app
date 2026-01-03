import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getProject, createSurvey, setAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ChevronRight, Sparkles } from "lucide-react";

export default function ProjectWizard() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [survey, setSurvey] = useState({
    soil_type: "",
    ph: "",
    drainage: "",
    sun_exposure: "",
    wind_exposure: "",
    maintenance_level: "",
    notes: ""
  });

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchProject();
    }
  }, [token, projectId]);

  const fetchProject = async () => {
    try {
      const response = await getProject(projectId);
      setProject(response.data);
    } catch (error) {
      toast.error("Ошибка загрузки проекта");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    if (!survey.soil_type || !survey.sun_exposure || !survey.maintenance_level) {
      toast.error("Пожалуйста, заполните обязательные поля");
      return;
    }

    try {
      await createSurvey(projectId, {
        ...survey,
        ph: survey.ph ? parseFloat(survey.ph) : null
      });
      toast.success("Анкета сохранена");
      navigate(`/projects/${projectId}/recommendations`);
    } catch (error) {
      toast.error("Ошибка сохранения анкеты");
    }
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
        <div className="max-w-4xl mx-auto px-6 py-6">
          <Link to="/dashboard" className="text-[#5A5A5A] hover:text-[#1A1A1A] transition-colors">
            ← Назад к проектам
          </Link>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1A1A1A] mt-4">
            {project?.name}
          </h1>
          <p className="text-[#5A5A5A] mt-2">Заполните анкету для получения AI-рекомендаций</p>
        </div>
      </div>

      {/* Wizard Content */}
      <div className="max-w-4xl mx-auto px-6 py-12" data-testid="project-wizard">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  s === step
                    ? "bg-[#DFFF00] text-[#2F4F4F]"
                    : s < step
                    ? "bg-[#2F4F4F] text-white"
                    : "bg-[#E5E5E0] text-[#8A8A8A]"
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`w-16 h-1 mx-2 transition-all duration-300 ${
                    s < step ? "bg-[#2F4F4F]" : "bg-[#E5E5E0]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <Card className="border-[#E5E5E0]">
          <CardContent className="p-8">
            {step === 1 && (
              <div className="space-y-6" data-testid="step-1">
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A] mb-6">
                  Условия почвы
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="soil_type">Тип почвы *</Label>
                  <Select
                    value={survey.soil_type}
                    onValueChange={(value) => setSurvey({ ...survey, soil_type: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите тип почвы" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="loamy">Суглинистая</SelectItem>
                      <SelectItem value="sandy">Песчаная</SelectItem>
                      <SelectItem value="clay">Глинистая</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ph">pH почвы</Label>
                  <Input
                    id="ph"
                    type="number"
                    step="0.1"
                    value={survey.ph}
                    onChange={(e) => setSurvey({ ...survey, ph: e.target.value })}
                    placeholder="6.5"
                    className="bg-[#F9F9F7] border-[#E5E5E0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drainage">Дренаж</Label>
                  <Select
                    value={survey.drainage}
                    onValueChange={(value) => setSurvey({ ...survey, drainage: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите дренаж" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="good">Хороший</SelectItem>
                      <SelectItem value="moderate">Умеренный</SelectItem>
                      <SelectItem value="poor">Плохой</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6" data-testid="step-2">
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A] mb-6">
                  Условия освещения
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="sun_exposure">Освещение *</Label>
                  <Select
                    value={survey.sun_exposure}
                    onValueChange={(value) => setSurvey({ ...survey, sun_exposure: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите уровень освещения" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full sun">Полное солнце</SelectItem>
                      <SelectItem value="partial shade">Полутень</SelectItem>
                      <SelectItem value="shade">Тень</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wind_exposure">Ветровое воздействие</Label>
                  <Select
                    value={survey.wind_exposure}
                    onValueChange={(value) => setSurvey({ ...survey, wind_exposure: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите уровень" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sheltered">Защищено</SelectItem>
                      <SelectItem value="moderate">Умеренное</SelectItem>
                      <SelectItem value="exposed">Открытое</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6" data-testid="step-3">
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A] mb-6">
                  Уровень ухода
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="maintenance_level">Уровень ухода *</Label>
                  <Select
                    value={survey.maintenance_level}
                    onValueChange={(value) => setSurvey({ ...survey, maintenance_level: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите уровень ухода" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Низкий</SelectItem>
                      <SelectItem value="medium">Средний</SelectItem>
                      <SelectItem value="high">Высокий</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Дополнительные пожелания</Label>
                  <Textarea
                    id="notes"
                    value={survey.notes}
                    onChange={(e) => setSurvey({ ...survey, notes: e.target.value })}
                    placeholder="Например: Хочу больше цветущих растений..."
                    className="bg-[#F9F9F7] border-[#E5E5E0] min-h-[120px]"
                  />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="border-[#E5E5E0] text-[#5A5A5A] rounded-full px-6 py-6"
                >
                  Назад
                </Button>
              )}
              <div className="flex-1" />
              {step < 3 ? (
                <Button
                  onClick={handleNext}
                  className="bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full px-8 py-6 transition-all duration-300"
                  data-testid="next-step-btn"
                >
                  Далее
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full px-8 py-6 font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] transition-all duration-300"
                  data-testid="generate-recommendations-btn"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Генерировать рекомендации
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
