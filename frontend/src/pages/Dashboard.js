import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProjects, createProject, setAuthToken } from "@/lib/api";
import { toast } from "sonner";
import { Plus, Leaf, LogOut } from "lucide-react";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    location: "",
    area_m2: "",
    style: "",
    budget: ""
  });
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchProjects();
    }
  }, [token]);

  const fetchProjects = async () => {
    try {
      const response = await getProjects();
      setProjects(response.data);
    } catch (error) {
      toast.error("Ошибка загрузки проектов");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name) {
      toast.error("Введите название проекта");
      return;
    }

    try {
      const response = await createProject({
        name: newProject.name,
        location: newProject.location || null,
        area_m2: newProject.area_m2 ? parseFloat(newProject.area_m2) : null,
        style: newProject.style || null,
        budget: newProject.budget ? parseFloat(newProject.budget) : null
      });
      toast.success("Проект создан");
      setDialogOpen(false);
      setNewProject({ name: "", location: "", area_m2: "", style: "", budget: "" });
      navigate(`/projects/${response.data.id}/wizard`);
    } catch (error) {
      toast.error("Ошибка создания проекта");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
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
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <Leaf className="w-8 h-8 text-[#2F4F4F]" strokeWidth={1.5} />
            <h1 className="font-['Playfair_Display'] text-2xl font-bold text-[#1A1A1A]">
              GreenMind
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[#5A5A5A]">{user?.email}</span>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-[#5A5A5A] hover:text-[#1A1A1A]"
              data-testid="logout-btn"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12" data-testid="dashboard">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-['Playfair_Display'] text-4xl font-bold text-[#1A1A1A]">
            Мои проекты
          </h2>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full px-6 py-6 font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] transition-all duration-300"
                data-testid="create-project-btn"
              >
                <Plus className="w-5 h-5 mr-2" />
                Новый проект
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="font-['Playfair_Display'] text-2xl">
                  Создать новый проект
                </DialogTitle>
                <DialogDescription>
                  Заполните основную информацию о вашем участке
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Название проекта *</Label>
                  <Input
                    id="name"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    placeholder="Мой сад"
                    className="bg-[#F9F9F7] border-[#E5E5E0]"
                    data-testid="project-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Местоположение</Label>
                  <Input
                    id="location"
                    value={newProject.location}
                    onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
                    placeholder="Алматы, Казахстан"
                    className="bg-[#F9F9F7] border-[#E5E5E0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">Площадь (м²)</Label>
                  <Input
                    id="area"
                    type="number"
                    value={newProject.area_m2}
                    onChange={(e) => setNewProject({ ...newProject, area_m2: e.target.value })}
                    placeholder="500"
                    className="bg-[#F9F9F7] border-[#E5E5E0]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="style">Стиль</Label>
                  <Select
                    value={newProject.style}
                    onValueChange={(value) => setNewProject({ ...newProject, style: value })}
                  >
                    <SelectTrigger className="bg-[#F9F9F7] border-[#E5E5E0]">
                      <SelectValue placeholder="Выберите стиль" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contemporary">Современный</SelectItem>
                      <SelectItem value="minimalist">Минималистичный</SelectItem>
                      <SelectItem value="natural">Природный</SelectItem>
                      <SelectItem value="cottage">Загородный</SelectItem>
                      <SelectItem value="formal">Формальный</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budget">Бюджет (KZT)</Label>
                  <Input
                    id="budget"
                    type="number"
                    value={newProject.budget}
                    onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
                    placeholder="1000000"
                    className="bg-[#F9F9F7] border-[#E5E5E0]"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full py-6 font-medium transition-all duration-300"
                >
                  Создать проект
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {projects.length === 0 ? (
          <Card className="border-[#E5E5E0] border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Leaf className="w-16 h-16 text-[#8A8A8A] mb-4" strokeWidth={1} />
              <CardTitle className="font-['Playfair_Display'] text-2xl text-[#5A5A5A] mb-2">
                Нет проектов
              </CardTitle>
              <CardDescription className="text-center max-w-md">
                Создайте свой первый проект, чтобы начать подбор растений с помощью AI
              </CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="border-[#E5E5E0] hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => navigate(`/projects/${project.id}/wizard`)}
                data-testid={`project-card-${project.id}`}
              >
                <CardHeader>
                  <CardTitle className="font-['Playfair_Display'] text-xl text-[#1A1A1A]">
                    {project.name}
                  </CardTitle>
                  <CardDescription className="text-[#5A5A5A]">
                    {project.location || "Местоположение не указано"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-[#5A5A5A]">
                    {project.area_m2 && (
                      <p>Площадь: {project.area_m2} м²</p>
                    )}
                    {project.style && (
                      <p>Стиль: {project.style}</p>
                    )}
                    {project.budget && (
                      <p>Бюджет: {project.budget.toLocaleString()} KZT</p>
                    )}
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
