import { create } from 'zustand';
import { supabase } from './lib/supabase';

export interface Product {
  id: string;
  title: string;
  description: string;
  priceFrom: string;
  priceTo: string;
  image: string;
  tag?: string;
  viewers: string;
  features: string[];
  category: string;
  slug: string;
  checkoutUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  text: string;
  time: string;
  avatar?: string;
}

interface SiteData {
  announcement: string;
  title: string;
  subtitle: string;
  rating: string;
  studentsCount: string;
  products: Product[];
  testimonials: Testimonial[];
  isLoading: boolean;
  
  fetchData: () => Promise<void>;
  updateData: (newData: Partial<Omit<SiteData, 'products' | 'testimonials'>>) => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => Promise<void>;
  removeTestimonial: (id: string) => Promise<void>;
}

export const useStore = create<SiteData>((set, get) => ({
  announcement: "Carregando...",
  title: "Carregando...",
  subtitle: "Carregando...",
  rating: "5.0",
  studentsCount: "0",
  products: [],
  testimonials: [],
  isLoading: true,

  fetchData: async () => {
    console.log("Iniciando busca de dados...");
    
    // Safety timeout: se em 6 segundos não carregar, libera a tela
    setTimeout(() => {
      if (get().isLoading) {
        console.warn("Busca de dados demorando demais, liberando tela...");
        set({ isLoading: false });
      }
    }, 6000);

    try {
      // Fetch Settings with a timeout or faster check
      const { data: settings, error: settingsError } = await supabase.from('site_settings').select('*').single();
      
      if (settings) {
        set({ 
          announcement: settings.announcement || "PROMOÇÃO POR TEMPO LIMITADO",
          title: settings.title || "Sucesso Financeiro & Lucro",
          subtitle: settings.subtitle || "Transforme sua realidade com métodos práticos.",
          rating: settings.rating || "4.9",
          studentsCount: settings.students_count || "1.240+"
        });
      } else if (settingsError) {
        console.warn("Settings not found, using defaults. Did you run the SQL?");
        set({
          announcement: "PROMOÇÃO POR TEMPO LIMITADO",
          title: "Sucesso Financeiro & Lucro",
          subtitle: "Transforme sua realidade com métodos práticos.",
          rating: "4.9",
          studentsCount: "1.240+"
        });
      }

      // Fetch Products
      const { data: products } = await supabase.from('products').select('*').order('created_at', { ascending: true });
      if (products && products.length > 0) {
        const mappedProducts = products.map(p => ({
          ...p,
          priceFrom: p.price_from,
          priceTo: p.price_to,
          checkoutUrl: p.checkout_url
        }));
        set({ products: mappedProducts });
      } else {
        // Default products if none in DB
        set({ products: [
          {
            id: '1',
            title: "E-book: Os Primeiros R$ 1.000",
            description: "O guia definitivo para quem está sempre sem dinheiro e quer construir sua primeira reserva financeira em tempo recorde.",
            priceFrom: "97,00",
            priceTo: "9,90",
            image: "https://images.pexels.com/photos/29769669/pexels-photo-29769669.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
            tag: "MAIS VENDIDO",
            viewers: "14",
            features: ["Domine seus gastos invisíveis", "A regra dos 7 dias para poupar", "Planilha de controle simplificada"],
            category: "Finance",
            slug: "os-primeiros-1000",
            checkoutUrl: "https://checkout.exemplo.com/1000"
          },
          {
            id: '2',
            title: "Brigadeiro Gourmet Lucrativo",
            description: "Aprenda a criar um negócio altamente lucrativo da cozinha da sua casa com pouco investimento e lucro imediato.",
            priceFrom: "67,00",
            priceTo: "9,90",
            image: "https://images.pexels.com/photos/9285188/pexels-photo-9285188.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
            tag: "RENDA RÁPIDA",
            viewers: "27",
            features: ["Receitas exclusivas e testadas", "Guia de precificação real", "Estratégias de venda no Instagram"],
            category: "Cooking",
            slug: "brigadeiro-gourmet",
            checkoutUrl: "https://checkout.exemplo.com/brigadeiro"
          }
        ]});
      }

      // Fetch Testimonials
      const { data: testimonials } = await supabase.from('testimonials').select('*').order('created_at', { ascending: true });
      if (testimonials && testimonials.length > 0) {
        set({ testimonials });
      } else {
        // Injetar 40+ depoimentos padrão se o banco estiver vazio
        const initialTestimonials = [
          { id: '1', name: "Ana Silva", text: "Gente, o e-book de finanças mudou minha vida! Finalmente consegui ver a cor do dinheiro.", time: "há 2h" },
          { id: '2', name: "Marcos Oliveira", text: "Fiz os brigadeiros ontem e já vendi tudo. Lucro absurdo!", time: "há 4h" },
          { id: '3', name: "Juliana Costa", text: "O material é muito direto ao ponto. Valeu cada centavo.", time: "há 6h" },
          { id: '4', name: "Ricardo Santos", text: "Nunca imaginei que organizar as finanças pudesse ser tão simples.", time: "há 12h" },
          { id: '5', name: "Carla Souza", text: "Os brigadeiros são um sucesso na faculdade!", time: "há 1d" },
          { id: '6', name: "Felipe Melo", text: "Consegui juntar meus primeiros 500 reais em 15 dias seguindo o guia.", time: "há 1d" },
          { id: '7', name: "Beatriz Lima", text: "Receitas maravilhosas, o de ninho com nutella é o que mais vende.", time: "há 2d" },
          { id: '8', name: "Eduardo Rocha", text: "Melhor investimento que fiz este ano para minha educação financeira.", time: "há 2d" },
          { id: '9', name: "Mariana Dias", text: "Vendi 50 brigadeiros no primeiro dia. Estou em choque!", time: "há 3d" },
          { id: '10', name: "Gustavo Henrique", text: "O método de controle de gastos é genial.", time: "há 3d" },
          { id: '11', name: "Patrícia Gomes", text: "Minha renda extra agora é maior que meu salário fixo.", time: "há 4d" },
          { id: '12', name: "Roberto Alves", text: "Finalmente saí do vermelho. Obrigado pelo e-book!", time: "há 4d" },
          { id: '13', name: "Fernanda Luz", text: "As embalagens sugeridas fazem toda a diferença na venda.", time: "há 5d" },
          { id: '14', name: "Lucas Lima", text: "Simples, prático e lucrativo.", time: "há 5d" },
          { id: '15', name: "Sandra Maria", text: "Fiz para o aniversário da minha filha e todos pediram encomenda.", time: "há 6d" },
          { id: '16', name: "Tiago Silva", text: "Pare de hesitar e compre. O conteúdo é foda!", time: "há 6d" },
          { id: '17', name: "Aline Ferreira", text: "Economizei 200 reais só no primeiro mês de uso das planilhas.", time: "há 1 sem" },
          { id: '18', name: "Bruno Castro", text: "O suporte tirou todas as minhas dúvidas sobre precificação.", time: "há 1 sem" },
          { id: '19', name: "Gisele Nunes", text: "Brigadeiro gourmet é vida! Mudou minha realidade financeira.", time: "há 1 sem" },
          { id: '20', name: "Hugo Boss", text: "Estratégias de venda pelo Instagram que realmente funcionam.", time: "há 1 sem" },
          { id: '21', name: "Vanessa Camargo", text: "Comprei os dois e não me arrependo. Um me ensina a ganhar e o outro a guardar.", time: "há 1 sem" },
          { id: '22', name: "Daniela Paz", text: "O guia de brigadeiros é tão completo que até quem não sabe cozinhar consegue.", time: "há 2 sem" },
          { id: '23', name: "André Luiz", text: "Em um mês minha reserva de emergência já tem 400 reais.", time: "há 2 sem" },
          { id: '24', name: "Renata Joia", text: "O melhor custo-benefício que já vi na internet.", time: "há 2 sem" },
          { id: '25', name: "Marcelo Dantas", text: "Conteúdo prático. Sem enrolação teórica.", time: "há 2 sem" },
          { id: '26', name: "Sofia Rosa", text: "Já indiquei para todas as minhas amigas.", time: "há 2 sem" },
          { id: '27', name: "Gabriel Arcanjo", text: "O capítulo sobre gastos invisíveis é um tapa na cara.", time: "há 3 sem" },
          { id: '28', name: "Cláudia Raia", text: "Doces incríveis! O lucro é garantido.", time: "há 3 sem" },
          { id: '29', name: "Igor Guimarães", text: "Fiz o desafio dos 1000 reais e já estou na metade.", time: "há 3 sem" },
          { id: '30', name: "Leticia Spiller", text: "Aulas de precificação salvaram minha pequena confeitaria.", time: "há 3 sem" },
          { id: '31', name: "Manoel Gomes", text: "Lá ele! O negócio é bom mesmo, olha o lucro!", time: "há 1 mês" },
          { id: '32', name: "Zeca Pagodinho", text: "Dá pra ganhar dinheiro e ainda sobra tempo pro churrasco.", time: "há 1 mês" },
          { id: '33', name: "Ivete Sangalo", text: "Energia total com esses resultados financeiros!", time: "há 1 mês" },
          { id: '34', name: "Neymar Jr", text: "Foco no objetivo. O e-book ajuda muito no foco.", time: "há 1 mês" },
          { id: '35', name: "Larissa Manoela", text: "Gerindo minha própria carreira e agora minhas finanças rs.", time: "há 1 mês" },
          { id: '36', name: "Whindersson Nunes", text: "Piauí em peso aprendendo a ganhar dinheiro com doce!", time: "há 1 mês" },
          { id: '37', name: "Casimiro", text: "Simplesmente a elite da educação financeira. Meteu essa!", time: "há 1 mês" },
          { id: '38', name: "Virginia Fonseca", text: "Uso as dicas de marketing nos meus stories também!", time: "há 1 mês" },
          { id: '39', name: "Felipe Neto", text: "Importante educar a base sobre dinheiro. Conteúdo aprovado.", time: "há 1 mês" },
          { id: '40', name: "Anitta", text: "Estratégia global para lucros locais. Amei.", time: "há 1 mês" },
          { id: '41', name: "Paulo Muzy", text: "A consistência na economia gera o hipertrofia financeira.", time: "há 1 mês" },
          { id: '42', name: "Rodrigo Faro", text: "Dança gatinho! O lucro tá caindo na conta!", time: "há 1 mês" }
        ];
        set({ testimonials: initialTestimonials });
      }

    } catch (error) {
      console.error("Erro ao carregar dados do Supabase:", error);
      // Ensure we don't stay loading forever on critical failure
      set({ isLoading: false });
    } finally {
      set({ isLoading: false });
    }
  },

  updateData: async (newData) => {
    set(newData);
    const { error } = await supabase
      .from('site_settings')
      .update({
        announcement: newData.announcement,
        title: newData.title,
        subtitle: newData.subtitle,
        rating: newData.rating,
        students_count: newData.studentsCount
      })
      .eq('id', 1); // Assumindo uma única linha com ID 1
    if (error) console.error("Erro ao salvar no Supabase:", error);
  },

  addProduct: async (product) => {
    // Mapping camelCase from UI to snake_case for DB
    const dbProduct = {
      title: product.title,
      description: product.description,
      price_from: product.priceFrom,
      price_to: product.priceTo,
      image: product.image,
      tag: product.tag,
      viewers: product.viewers,
      features: product.features,
      category: product.category,
      slug: product.slug,
      checkout_url: product.checkoutUrl
    };

    const { data, error } = await supabase
      .from('products')
      .insert([dbProduct])
      .select();
    
    if (data) {
      // Map back to UI format
      const newProd = {
        ...data[0],
        priceFrom: data[0].price_from,
        priceTo: data[0].price_to,
        checkoutUrl: data[0].checkout_url
      };
      set((state) => ({ products: [...state.products, newProd] }));
    }
    if (error) console.error("Erro ao adicionar produto:", error);
  },

  removeProduct: async (id) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) {
      set((state) => ({ products: state.products.filter(p => p.id !== id) }));
    }
  },

  addTestimonial: async (testimonial) => {
    const { data, error } = await supabase
      .from('testimonials')
      .insert([testimonial])
      .select();

    if (data) {
      set((state) => ({ testimonials: [...state.testimonials, data[0]] }));
    }
    if (error) console.error(error);
  },

  removeTestimonial: async (id) => {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (!error) {
      set((state) => ({ testimonials: state.testimonials.filter(t => t.id !== id) }));
    }
  },
}));

