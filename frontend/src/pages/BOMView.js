import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateBOM, getBOM, exportPDF, setAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { FileDown, Loader2, Calculator } from "lucide-react";

export default function BOMView() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [bom, setBom] = useState(null);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchBOM();
    }
  }, [token, projectId]);

  const fetchBOM = async () => {
    setLoading(true);
    try {
      const response = await getBOM(projectId);
      setBom(response.data);
    } catch (error) {
      console.log("No BOM yet");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await generateBOM(projectId);
      setBom(response.data);
      toast.success("Ведомость сгенерирована");
    } catch (error) {
      toast.error("Ошибка генерации ведомости");
    } finally {
      setGenerating(false);
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const response = await exportPDF(projectId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `project_${projectId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("PDF успешно экспортирован");
    } catch (error) {
      toast.error("Ошибка экспорта PDF");
    } finally {
      setExporting(false);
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
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
          <Link to="/dashboard" className="text-[#5A5A5A] hover:text-[#1A1A1A] transition-colors">
            ← Назад к проектам
          </Link>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1A1A1A] mt-4">
            Ведомость и смета
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12" data-testid="bom-view">
        {!bom ? (
          <Card className="border-[#E5E5E0]">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Calculator className="w-16 h-16 text-[#2F4F4F] mb-6" strokeWidth={1.5} />
              <CardTitle className="font-['Playfair_Display'] text-2xl text-[#1A1A1A] mb-4">
                Генерировать ведомость
              </CardTitle>
              <p className="text-center max-w-md text-[#5A5A5A] mb-8">
                Создайте полную ведомость растений с ценами и количеством
              </p>
              <Button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full px-8 py-6 transition-all duration-300"
                data-testid="generate-bom-btn"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Calculator className="w-5 h-5 mr-2" />
                    Генерировать
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A]">
                Спецификация растений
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
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full px-6 font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] transition-all duration-300"
                  data-testid="export-pdf-btn"
                >
                  {exporting ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <FileDown className="w-5 h-5 mr-2" />
                  )}
                  Экспорт PDF
                </Button>
              </div>
            </div>

            <Card className="border-[#E5E5E0]">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#2F4F4F] text-white">
                      <tr>
                        <th className="px-6 py-4 text-left font-semibold">Название</th>
                        <th className="px-6 py-4 text-right font-semibold">Кол-во</th>
                        <th className="px-6 py-4 text-right font-semibold">Цена за ед.</th>
                        <th className="px-6 py-4 text-right font-semibold">Сумма</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bom.lines.map((line, index) => (
                        <tr
                          key={index}
                          className="border-b border-[#E5E5E0] hover:bg-[#F5F5F0] transition-colors"
                          data-testid={`bom-line-${index}`}
                        >
                          <td className="px-6 py-4 text-[#1A1A1A]">{line.plant_name}</td>
                          <td className="px-6 py-4 text-right text-[#5A5A5A]">{line.qty}</td>
                          <td className="px-6 py-4 text-right font-['JetBrains_Mono'] text-[#5A5A5A]">
                            {line.unit_price.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-right font-['JetBrains_Mono'] font-semibold text-[#1A1A1A]">
                            {line.total.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#DFFF00]">
                        <td colSpan="3" className="px-6 py-6 text-right font-bold text-[#2F4F4F] text-lg">
                          ИТОГО:
                        </td>
                        <td className="px-6 py-6 text-right font-['JetBrains_Mono'] font-bold text-[#2F4F4F] text-xl" data-testid="bom-total">
                          {bom.total.toLocaleString()} {bom.currency}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="border-[#E5E5E0] bg-[#F5F5F0]">
              <CardHeader>
                <CardTitle className="text-lg text-[#1A1A1A]">Примечания</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-2 text-[#5A5A5A] text-sm">
                  <li>Цены являются ориентировочными и могут варьироваться</li>
                  <li>Для точной сметы свяжитесь с питомниками</li>
                  <li>В смету не включены работы по посадке и доставке</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
