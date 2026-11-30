export interface RecentProject {
  id: string;
  title: string;
  category: 'engineering' | 'architecture' | 'cosplay' | 'deco' | 'corporate' | 'signage';
  categoryLabel: string;
  client: string;
  clientLocation: string;
  description: string;
  detailedSpecs: {
    material: string;
    layerHeight: string;
    infill: string;
    printDuration: string;
    weight: string;
    technology: string;
  };
  mainImage: string;
  galleryImages?: string[];
  highlightBadge: string;
  testimonialSnippet?: string;
  interiorDetails?: {
    title: string;
    items: string[];
  };
  gridSpan: {
    colSpan: string; // e.g. 'lg:col-span-7', 'lg:col-span-5', 'lg:col-span-4'
    rowSpan?: string;
  };
  imageHeight?: string;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  featured?: boolean;
}

export const RECENT_PROJECTS: RecentProject[] = [
  {
    id: 'proj-1',
    title: 'Maqueta Arquitectónica Modular Edificio Residencial',
    category: 'architecture',
    categoryLabel: 'Arquitectura & Urbanismo',
    client: 'Estudio de Arquitectura',
    clientLocation: 'Capital Federal',
    description: 'Impresión de maqueta arquitectónica por niveles modulares desmontables sobre planos técnicos, con terminación en blanco mate, carpinterías y balcones detallados.',
    detailedSpecs: {
      material: 'PLA+ Blanco Mate Arquitectura',
      layerHeight: '0.12 mm (Alta precisión)',
      infill: '15% Gyroid optimizado',
      printDuration: '48 horas (Niveles ensamblables)',
      weight: '920 g',
      technology: 'FDM Precisión Arquitectónica'
    },
    mainImage: '/assets/aistudio/arquitectura_3d_bca0eb26.jpg',
    galleryImages: [
      '/assets/aistudio/arquitectura_3d_bca0eb26.jpg',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80'
    ],
    highlightBadge: 'Escala 1:50 • Modular por Pisos',
    testimonialSnippet: 'La fidelidad dimensional y el encastre de las piezas facilitó la presentación ante los inversores.',
    interiorDetails: {
      title: 'Detalles del Modelo: Estructura Modular por Pisos',
      items: [
        'Niveles seccionales desmontables para inspeccionar la distribución de ambientes y alturas de entrepiso.',
        'Ventanas con marcos perfilados a escala y balcones voladizos impresos con tolerancias de ajuste milimétrico.',
        'Base de encastre hexagonal perfecta para presentaciones ante clientes y comisiones de obra.'
      ]
    },
    gridSpan: {
      colSpan: 'lg:col-span-8',
      rowSpan: 'lg:row-span-2'
    },
    featured: true
  },
  {
    id: 'proj-2',
    title: 'PROTOTIPOS',
    category: 'engineering',
    categoryLabel: 'PROTOTIPOS',
    client: 'Taller Técnico',
    clientLocation: 'Capital Federal',
    description: 'Desarrollo, prototipado rápido y fabricación de piezas mecánicas, engranajes técnicos y componentes industriales con tolerancias de precisión milimétrica.',
    detailedSpecs: {
      material: 'PETG / PLA+ Industrial & Resina Técnica',
      layerHeight: '0.12 mm (Alta precisión)',
      infill: '40% Gyroid reforzado',
      printDuration: '22 horas',
      weight: 'Piezas técnicas a escala',
      technology: 'FDM & SLA Prototipado Rápido'
    },
    mainImage: '/assets/aistudio/prototipos-3d_Portada_4e0f3dd0.jpg',
    galleryImages: [
      '/assets/aistudio/prototipos-3d_Portada_4e0f3dd0.jpg'
    ],
    highlightBadge: 'PROTOTIPOS',
    testimonialSnippet: 'Pudimos validar la ergonomía y el ensamble técnico de todas las piezas antes de mandarlas a producción seriada.',
    gridSpan: {
      colSpan: 'lg:col-span-4'
    }
  },
  {
    id: 'proj-3',
    title: 'Letrero en 3D',
    category: 'signage',
    categoryLabel: 'Letrero en 3D',
    client: 'Letrero Personalizado Luminous',
    clientLocation: 'Capital Federal',
    description: 'Fabricación de letrero en 3D corpóreo con iluminación LED integrada, difusores translúcidos de color y estructura en PLA negro mate de alta resistencia.',
    detailedSpecs: {
      material: 'PLA Negro Mate & Difusor Translúcido UV',
      layerHeight: '0.16 mm (Bordes perfilados nítidos)',
      infill: '30% Honeycomb estructural',
      printDuration: '18 horas',
      weight: '520 g',
      technology: 'FDM Ensamblado con Tira LED Integrada'
    },
    mainImage: '/assets/aistudio/letrero_-3d_e94306f3.jpg',
    galleryImages: [
      '/assets/aistudio/letrero_-3d_e94306f3.jpg'
    ],
    highlightBadge: 'Letrero en 3D • LED Neón Integrado',
    testimonialSnippet: 'La intensidad de la luz y la definición de las letras corpóreas quedaron increíbles en el escritorio.',
    imageFit: 'cover',
    imagePosition: 'center 60%',
    gridSpan: {
      colSpan: 'lg:col-span-4'
    }
  },
  {
    id: 'proj-4',
    title: 'Set de Trofeos y Premiaciones 3D (Oro, Plata y Bronce)',
    category: 'corporate',
    categoryLabel: 'Trofeos y Premiaciones 3D',
    client: 'Torneos, Eventos & Competencias',
    clientLocation: 'Capital Federal',
    description: 'Fabricación de trofeos de premiación en relieve 3D para podio (Oro, Plata y Bronce) con acabados metalizados silk y peana escalonada en negro mate.',
    detailedSpecs: {
      material: 'PLA+ Silk Oro, Plata, Bronce & Base Negra',
      layerHeight: '0.16 mm (Alta nitidez dimensional)',
      infill: '30% Grid reforzado',
      printDuration: '36 horas (Set completo de 3 trofeos)',
      weight: '380 g c/u',
      technology: 'FDM Multicolor Silk & Ensamble de Precisión'
    },
    mainImage: '/assets/aistudio/trofeo_-1-_3d_95613832.jpg',
    galleryImages: [
      '/assets/aistudio/trofeo_-1-_3d_95613832.jpg'
    ],
    highlightBadge: 'Set Podio Oro / Plata / Bronce 3D',
    testimonialSnippet: 'La calidad del relieve y el brillo de los tonos metalizados quedaron espectaculares para la entrega de premios.',
    imageFit: 'cover',
    imagePosition: 'center',
    gridSpan: {
      colSpan: 'lg:col-span-4'
    }
  },
  {
    id: 'proj-5',
    title: 'Colección de Veladores y Lámparas de Mesa Geométricas 3D',
    category: 'deco',
    categoryLabel: 'Arte & Decoración',
    client: 'Estudio de Diseño Lumen',
    clientLocation: 'Córdoba Capital',
    description: 'Diseño contemporáneo de veladores de mesa impresos en 3D con torsión geométrica y difusores en espiral. Fabricados en PLA blanco translúcido con base circular mate e iluminación LED cálida envolvente.',
    detailedSpecs: {
      material: 'PLA Translúcido Premium & Base Negra Mate',
      layerHeight: '0.20 mm en modo Vaso Espiral',
      infill: '100% Continuo en difusor',
      printDuration: '16 horas',
      weight: '380 g',
      technology: 'FDM Vaso Espiral Continuo'
    },
    mainImage: '/images/velador_arte_decoracion_3d.jpg',
    galleryImages: [
      '/images/velador_arte_decoracion_3d.jpg'
    ],
    highlightBadge: 'Diseño Torsión & Espiral • Luz Cálida',
    testimonialSnippet: 'La difusión de la luz cálida y el acabado de la torsión geométrica impresionaron a todos nuestros clientes.',
    imageHeight: 'h-48 sm:h-52',
    imageFit: 'cover',
    imagePosition: 'center 35%',
    gridSpan: {
      colSpan: 'lg:col-span-4'
    }
  }
];

export const GALLERY_STATS = [
  { label: 'Proyectos Entregados', value: '200+' },
  { label: 'Tolerancia Dimensional', value: '±0.1 mm' },
  { label: 'Horas de Impresión', value: '600 h+' },
  { label: 'Materiales Especiales', value: '8 Variedades' }
];
