import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getPlants } from "@/lib/api";
import { toast } from "sonner";
import { Search, Leaf } from "lucide-react";

export default function PlantCatalog() {
  const [plants, setPlants] = useState([]);
  const [filteredPlants, setFilteredPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [styleFilter, setStyleFilter] = useState("");

  useEffect(() => {
    fetchPlants();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, typeFilter, styleFilter, plants]);

  const fetchPlants = async () => {
    try {
      const response = await getPlants();
      setPlants(response.data);
      setFilteredPlants(response.data);
    } catch (error) {
      toast.error("Ошибка загрузки каталога");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...plants];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(plant =>
        plant.name_ru.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plant.name_latin.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (typeFilter) {
      filtered = filtered.filter(plant => plant.type === typeFilter);
    }

    // Style filter
    if (styleFilter) {
      filtered = filtered.filter(plant =>
        plant.styles && plant.styles.includes(styleFilter)
      );
    }

    setFilteredPlants(filtered);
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
            ← Назад
          </Link>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1A1A1A] mt-4">
            Каталог растений
          </h1>
          <p className="text-[#5A5A5A] mt-2">
            {filteredPlants.length} растений для Казахстана и СНГ
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8" data-testid="plant-catalog">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#8A8A8A]" />
            <Input
              placeholder="Поиск по названию..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white border-[#E5E5E0]"
              data-testid="search-input"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="bg-white border-[#E5E5E0]">
              <SelectValue placeholder="Тип растения" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все типы</SelectItem>
              <SelectItem value="tree">Деревья</SelectItem>
              <SelectItem value="shrub">Кустарники</SelectItem>
              <SelectItem value="perennial">Многолетники</SelectItem>
            </SelectContent>
          </Select>
          <Select value={styleFilter} onValueChange={setStyleFilter}>
            <SelectTrigger className="bg-white border-[#E5E5E0]">
              <SelectValue placeholder="Стиль" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все стили</SelectItem>
              <SelectItem value="contemporary">Современный</SelectItem>
              <SelectItem value="minimalist">Минималистичный</SelectItem>
              <SelectItem value="natural">Природный</SelectItem>
              <SelectItem value="cottage">Загородный</SelectItem>
              <SelectItem value="formal">Формальный</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredPlants.length === 0 ? (
          <Card className="border-[#E5E5E0]">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Leaf className="w-16 h-16 text-[#8A8A8A] mb-4" strokeWidth={1} />
              <CardTitle className="font-['Playfair_Display'] text-2xl text-[#5A5A5A] mb-2">
                Растения не найдены
              </CardTitle>
              <CardDescription>Попробуйте изменить фильтры</CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPlants.map((plant) => (
              <Card
                key={plant.id}
                className="border-[#E5E5E0] hover:shadow-lg transition-all duration-300"
                data-testid={`plant-card-${plant.id}`}
              >
                <CardHeader>
                  <CardTitle className="font-['Playfair_Display'] text-lg text-[#1A1A1A]">
                    {plant.name_ru}
                  </CardTitle>
                  <CardDescription className="text-sm italic text-[#5A5A5A]">
                    {plant.name_latin}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-[#5A5A5A] space-y-1">
                    <p>
                      <span className="font-medium">Тип:</span>{" "}
                      {plant.type === "tree" && "Дерево"}
                      {plant.type === "shrub" && "Кустарник"}
                      {plant.type === "perennial" && "Многолетник"}
                    </p>
                    {plant.height_m && (
                      <p>
                        <span className="font-medium">Высота:</span> {plant.height_m} м
                      </p>
                    )}
                    {plant.sun_requirement && (
                      <p>
                        <span className="font-medium">Освещение:</span> {plant.sun_requirement}
                      </p>
                    )}
                    {plant.care_level && (
                      <p>
                        <span className="font-medium">Уход:</span> {plant.care_level}
                      </p>
                    )}
                  </div>
                  {plant.description && (
                    <p className="text-sm text-[#5A5A5A] leading-relaxed line-clamp-3">
                      {plant.description}
                    </p>
                  )}
                  <div className="pt-2 border-t border-[#E5E5E0]">
                    <p className="font-['JetBrains_Mono'] text-lg font-bold text-[#2F4F4F]">
                      {plant.price.toLocaleString()} KZT
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
