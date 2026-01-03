import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createPlan, getPlan, setAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Plus, Trash2, Save, ArrowRight } from "lucide-react";

export default function PlanEditor() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [zones, setZones] = useState([
    { name: "Входная группа", type: "entrance", description: "" },
    { name: "Центральная зона", type: "main", description: "" },
    { name: "Периметр", type: "perimeter", description: "" }
  ]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchPlan();
    }
  }, [token, projectId]);

  const fetchPlan = async () => {
    try {
      const response = await getPlan(projectId);
      setZones(response.data.zones);
      setNotes(response.data.notes || "");
    } catch (error) {
      console.log("No plan yet, using default zones");
    } finally {
      setLoading(false);
    }
  };

  const handleAddZone = () => {
    setZones([...zones, { name: "", type: "custom", description: "" }]);
  };

  const handleRemoveZone = (index) => {
    const newZones = zones.filter((_, i) => i !== index);
    setZones(newZones);
  };

  const handleZoneChange = (index, field, value) => {
    const newZones = [...zones];
    newZones[index][field] = value;
    setZones(newZones);
  };

  const handleSave = async () => {
    if (zones.some(z => !z.name)) {
      toast.error("Все зоны должны иметь названия");
      return;
    }

    setSaving(true);
    try {
      await createPlan(projectId, { zones, notes });
      toast.success("План сохранен");
    } catch (error) {
      toast.error("Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  const handleContinue = () => {
    navigate(`/projects/${projectId}/bom`);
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
            План участка
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12" data-testid="plan-editor">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Zone Editor */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A]">
                Зоны участка
              </h2>
              <Button
                onClick={handleAddZone}
                variant="outline"
                className="border-[#E5E5E0] rounded-full"
                data-testid="add-zone-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Добавить зону
              </Button>
            </div>

            {zones.map((zone, index) => (
              <Card key={index} className="border-[#E5E5E0]" data-testid={`zone-card-${index}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-lg">Зона {index + 1}</CardTitle>
                  {zones.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveZone(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={`zone-name-${index}`}>Название *</Label>
                    <Input
                      id={`zone-name-${index}`}
                      value={zone.name}
                      onChange={(e) => handleZoneChange(index, "name", e.target.value)}
                      placeholder="Например: Входная группа"
                      className="bg-[#F9F9F7] border-[#E5E5E0]"
                      data-testid={`zone-name-input-${index}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`zone-description-${index}`}>Описание</Label>
                    <Textarea
                      id={`zone-description-${index}`}
                      value={zone.description}
                      onChange={(e) => handleZoneChange(index, "description", e.target.value)}
                      placeholder="Опишите зону..."
                      className="bg-[#F9F9F7] border-[#E5E5E0]"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="border-[#E5E5E0]">
              <CardHeader>
                <CardTitle>Общие заметки</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Дополнительные заметки по плану..."
                  className="bg-[#F9F9F7] border-[#E5E5E0] min-h-[120px]"
                  data-testid="notes-textarea"
                />
              </CardContent>
            </Card>
          </div>

          {/* Right: Visual Plan Representation */}
          <div className="lg:col-span-1">
            <Card className="border-[#E5E5E0] sticky top-6">
              <CardHeader>
                <CardTitle className="font-['Playfair_Display'] text-xl">
                  Визуализация плана
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-[#F5F5F0] rounded-xl p-8 aspect-square flex flex-col gap-3">
                  {zones.map((zone, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-lg p-4 border-2 border-[#2F4F4F] flex items-center justify-center text-center"
                      style={{ minHeight: `${100 / zones.length - 2}%` }}
                    >
                      <div>
                        <p className="font-semibold text-[#1A1A1A] text-sm">
                          {zone.name || `Зона ${index + 1}`}
                        </p>
                        {zone.description && (
                          <p className="text-xs text-[#5A5A5A] mt-1 line-clamp-2">
                            {zone.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full py-6 transition-all duration-300"
                    data-testid="save-plan-btn"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    {saving ? "Сохранение..." : "Сохранить"}
                  </Button>
                  <Button
                    onClick={handleContinue}
                    variant="outline"
                    className="w-full border-[#E5E5E0] rounded-full py-6"
                    data-testid="continue-to-bom-btn"
                  >
                    Продолжить
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
