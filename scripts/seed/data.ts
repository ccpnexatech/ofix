import type { OrderStatus, Priority, Role } from '@ofix/shared'

export const DEMO_PASSWORD = 'ofix-demo-123'

type Branch = 'Matriz Fortaleza' | 'Filial Aldeota' | 'Matriz'

export interface OrderSeed {
  branch: Branch
  customer: [name: string, phone: string]
  device: [type: string, brand: string, model: string]
  issue: string
  diagnosis?: string
  status: OrderStatus
  /** Days since the device arrived. */
  age: number
  /** Days from now to the promised date. Negative is late. */
  due?: number
  priority?: Priority
  /** Part and labor, in cents. */
  part?: [description: string, cents: number]
  labor?: [description: string, cents: number]
  /** The order this one returned from, by its position in the list. */
  returnOf?: number
}

const MAIN = 'Matriz Fortaleza'
const ALDEOTA = 'Filial Aldeota'

/** Every step, both branches, six months of deliveries, three late and two returns under warranty. */
const TECNORTE: OrderSeed[] = [
  {
    branch: MAIN,
    customer: ['Maria das Dores', '(85) 98811-0001'],
    device: ['Notebook', 'Dell', 'Inspiron 15'],
    issue: 'Não liga depois da queda de energia',
    diagnosis: 'Fonte queimada pelo pico de energia. Placa em bom estado.',
    status: 'DELIVERED',
    age: 168,
    part: ['Fonte original 65 W', 28_000],
    labor: ['Troca da fonte e testes', 14_000],
  },
  { branch: ALDEOTA, customer: ['João Batista', '(85) 98811-0002'], device: ['Celular', 'Samsung', 'Galaxy S22'], issue: 'Tela trincada depois de cair', diagnosis: 'Vidro e toque danificados. O restante funciona.', status: 'DELIVERED', age: 160, part: ['Tela completa', 65_000], labor: ['Troca da tela', 24_000] },
  {
    branch: MAIN,
    customer: ['Ana Beatriz Lima', '(85) 98811-0003'],
    device: ['Notebook', 'Lenovo', 'IdeaPad 3'],
    issue: 'Esquenta e desliga sozinho',
    diagnosis: 'Pasta térmica seca e ventilação obstruída por poeira.',
    status: 'DELIVERED',
    age: 134,
    part: ['Pasta térmica e ventoinha', 12_000],
    labor: ['Limpeza completa', 18_000],
  },
  { branch: ALDEOTA, customer: ['Carlos Eduardo', '(85) 98811-0004'], device: ['Videogame', 'Sony', 'PlayStation 5'], issue: 'Não aparece imagem na TV', diagnosis: 'Conector HDMI com pinos quebrados. Precisa de solda.', status: 'DELIVERED', age: 126, part: ['Conector HDMI', 18_000], labor: ['Solda na placa', 36_000] },
  {
    branch: MAIN,
    customer: ['Francisca Souza', '(85) 98811-0005'],
    device: ['Impressora', 'Epson', 'EcoTank L3250'],
    issue: 'Não puxa o papel',
    diagnosis: 'Rolete gasto pelo uso. Cabeça de impressão em bom estado.',
    status: 'DELIVERED',
    age: 101,
    part: ['Rolete de tração', 12_000],
    labor: ['Troca e calibração', 19_000],
  },
  { branch: MAIN, customer: ['Sérgio Pontes', '(85) 98811-0021'], device: ['Notebook', 'Apple', 'MacBook Air M1'], issue: 'Caiu café no teclado', diagnosis: 'Oxidação no teclado e no conector da bateria.', status: 'DELIVERED', age: 96, part: ['Teclado e conector', 78_000], labor: ['Desoxidação e montagem', 42_000] },
  {
    branch: ALDEOTA,
    customer: ['Larissa Gomes', '(85) 98811-0022'],
    device: ['Celular', 'Apple', 'iPhone 12'],
    issue: 'Bateria não dura metade do dia',
    diagnosis: 'Bateria com 71% de saúde. Placa sem consumo anormal.',
    status: 'DELIVERED',
    age: 70,
    part: ['Bateria certificada', 32_000],
    labor: ['Troca da bateria', 12_000],
  },
  {
    branch: MAIN,
    customer: ['Oficina Bezerra', '(85) 3222-7788'],
    device: ['Computador', 'Montado', 'Ryzen 5'],
    issue: 'Reinicia durante o trabalho',
    diagnosis: 'Memória com erro em um dos pentes. Fonte aprovada no teste.',
    status: 'DELIVERED',
    age: 64,
    part: ['Memória 16 GB', 34_000],
    labor: ['Diagnóstico e troca', 15_000],
  },
  { branch: ALDEOTA, customer: ['Pedro Alencar', '(85) 98811-0023'], device: ['Tablet', 'Samsung', 'Tab A8'], issue: 'Não carrega', diagnosis: 'Conector de carga solto. Bateria em bom estado.', status: 'DELIVERED', age: 42, part: ['Conector de carga', 9_000], labor: ['Solda e testes', 16_000] },
  { branch: MAIN, customer: ['Helena Prado', '(85) 98811-0024'], device: ['Notebook', 'HP', 'ProBook 440'], issue: 'Dobradiça quebrada', diagnosis: 'Dobradiça e base trincadas. Tela sem dano.', status: 'DELIVERED', age: 36, part: ['Base e dobradiças', 29_000], labor: ['Desmontagem e montagem', 22_000] },
  { branch: MAIN, customer: ['Roberto Nogueira', '(85) 98811-0006'], device: ['Notebook', 'Acer', 'Aspire 5'], issue: 'Algumas teclas falham', diagnosis: 'Trilhas do teclado oxidadas. Precisa trocar o conjunto.', status: 'DELIVERED', age: 24, part: ['Teclado', 22_000], labor: ['Troca do teclado', 16_000] },
  { branch: ALDEOTA, customer: ['Camila Torres', '(85) 98811-0025'], device: ['Celular', 'Xiaomi', 'Redmi Note 12'], issue: 'Câmera não abre', diagnosis: 'Módulo da câmera solto e com umidade.', status: 'DELIVERED', age: 18, part: ['Módulo da câmera', 21_000], labor: ['Troca e vedação', 13_000] },
  { branch: MAIN, customer: ['Davi Monteiro', '(85) 98811-0026'], device: ['Notebook', 'Dell', 'G15'], issue: 'Tela pisca durante o jogo', diagnosis: 'Cabo de vídeo com mau contato na dobra da tela.', status: 'DELIVERED', age: 15, part: ['Cabo de vídeo', 17_000], labor: ['Troca do cabo', 20_000] },
  { branch: MAIN, customer: ['Roberto Nogueira', '(85) 98811-0006'], device: ['Notebook', 'Acer', 'Aspire 5'], issue: 'A tecla espaço voltou a falhar', status: 'RECEIVED', age: 1, due: 3, priority: 'HIGH', returnOf: 10 },
  { branch: ALDEOTA, customer: ['Patrícia Mendes', '(85) 98811-0008'], device: ['Celular', 'Apple', 'iPhone 13'], issue: 'Bateria acaba em poucas horas', status: 'RECEIVED', age: 0, due: 4 },
  { branch: MAIN, customer: ['Luiz Henrique', '(85) 98811-0009'], device: ['Notebook', 'HP', 'Pavilion 14'], issue: 'Faz barulho e trava ao abrir arquivos', status: 'IN_DIAGNOSIS', age: 3, due: 2 },
  { branch: ALDEOTA, customer: ['Fernanda Castro', '(85) 98811-0010'], device: ['Tablet', 'Samsung', 'Tab S8'], issue: 'Não carrega nem liga', status: 'IN_DIAGNOSIS', age: 9, due: -1, priority: 'URGENT' },
  {
    branch: MAIN,
    customer: ['Antônio Ferreira', '(85) 98811-0011'],
    device: ['Notebook', 'Dell', 'Vostro 3520'],
    issue: 'Linhas verticais na tela',
    diagnosis: 'Tela com dano permanente e cabo de vídeo gasto. A troca dos dois resolve.',
    status: 'QUOTE_SENT',
    age: 4,
    due: 6,
    part: ['Tela 15,6 Full HD', 55_000],
    labor: ['Troca da tela e do cabo', 18_000],
  },
  {
    branch: ALDEOTA,
    customer: ['Juliana Rocha', '(85) 98811-0012'],
    device: ['Celular', 'Motorola', 'Edge 30'],
    issue: 'Fotos saem embaçadas',
    diagnosis: 'Lente riscada e módulo com umidade. Vale trocar os dois.',
    status: 'QUOTE_SENT',
    age: 5,
    due: 5,
    part: ['Câmera traseira', 30_000],
    labor: ['Troca e limpeza', 11_000],
  },
  { branch: MAIN, customer: ['Marcos Vinícius', '(85) 98811-0013'], device: ['Computador', 'Montado', 'Core i5'], issue: 'Desliga sozinho', diagnosis: 'Fonte com tensão instável no teste de carga.', status: 'APPROVED', age: 6, due: 1, part: ['Fonte 600 W', 26_000], labor: ['Troca e teste de carga', 9_000] },
  { branch: ALDEOTA, customer: ['Renata Farias', '(85) 98811-0014'], device: ['Notebook', 'Asus', 'VivoBook 15'], issue: 'Não carrega a bateria', diagnosis: 'Placa de carga queimada. O valor da peça pesa no reparo.', status: 'REJECTED', age: 8, part: ['Placa de carga', 68_000], labor: ['Troca da placa', 24_000] },
  {
    branch: MAIN,
    customer: ['Colégio Aurora', '(85) 3222-4455'],
    device: ['Impressora', 'HP', 'LaserJet M404'],
    issue: 'Impressão com manchas',
    diagnosis: 'Fusor gasto e cilindro riscado pelo papel.',
    status: 'IN_REPAIR',
    age: 10,
    due: -2,
    priority: 'HIGH',
    part: ['Fusor e cilindro', 47_000],
    labor: ['Troca e limpeza', 21_000],
  },
  { branch: MAIN, customer: ['Beatriz Sales', '(85) 98811-0016'], device: ['Celular', 'Samsung', 'Galaxy A54'], issue: 'Tela sem imagem', diagnosis: 'Tela queimada. Placa responde normalmente ao computador.', status: 'IN_REPAIR', age: 7, due: 2, part: ['Tela completa', 42_000], labor: ['Troca da tela', 15_000] },
  { branch: ALDEOTA, customer: ['Thiago Arruda', '(85) 98811-0017'], device: ['Videogame', 'Microsoft', 'Xbox Series S'], issue: 'Superaquece e apaga', diagnosis: 'Ventoinha travada e pasta térmica seca.', status: 'READY', age: 11, due: 0, part: ['Ventoinha', 16_000], labor: ['Limpeza e troca', 17_000] },
  { branch: MAIN, customer: ['Vanessa Lopes', '(85) 98811-0018'], device: ['Notebook', 'Samsung', 'Book 2'], issue: 'Wi-Fi cai o tempo todo', diagnosis: 'Placa de rede com defeito. Antenas em bom estado.', status: 'READY', age: 12, due: -3, part: ['Placa de rede', 14_000], labor: ['Troca e testes', 12_000] },
  { branch: ALDEOTA, customer: ['Igor Matos', '(85) 98811-0019'], device: ['Celular', 'LG', 'K62'], issue: 'Não liga', status: 'CANCELED', age: 30 },
]

const ELETROLAR: OrderSeed[] = [
  { branch: 'Matriz', customer: ['Severino Barros', '(81) 98822-0001'], device: ['Micro-ondas', 'Electrolux', 'MTO30'], issue: 'Não aquece', diagnosis: 'Magnetron queimado. Porta e painel em bom estado.', status: 'IN_REPAIR', age: 5, due: 3, part: ['Magnetron', 19_000], labor: ['Troca e teste', 11_000] },
  { branch: 'Matriz', customer: ['Lúcia Tavares', '(81) 98822-0002'], device: ['TV', 'LG', '50UQ801'], issue: 'Tem som e não tem imagem', status: 'RECEIVED', age: 1, due: 5 },
]

export interface CompanySeed {
  name: string
  slug: string
  document: string
  branches: { name: Branch; phone: string; address: string; city: string; state: string; zipCode: string; latitude: number; longitude: number }[]
  /** Without a branch, the person works in all of them. */
  team: { name: string; email: string; role: Role; branch?: Branch }[]
  orders: OrderSeed[]
}

export const COMPANIES: CompanySeed[] = [
  {
    name: 'TecNorte Assistência',
    slug: 'tecnorte',
    document: '12.345.678/0001-90',
    branches: [
      { name: MAIN, phone: '(85) 3222-1000', address: 'Av. Bezerra de Menezes, 100, São Gerardo', city: 'Fortaleza', state: 'CE', zipCode: '60325-002', latitude: -3.731862, longitude: -38.52667 },
      { name: ALDEOTA, phone: '(85) 3222-2000', address: 'Av. Santos Dumont, 1500, Aldeota', city: 'Fortaleza', state: 'CE', zipCode: '60150-160', latitude: -3.7327, longitude: -38.4967 },
    ],
    team: [
      { name: 'Ana Souza', email: 'admin@tecnorte.dev', role: 'ADMIN' },
      { name: 'Carlos Lima', email: 'tecnico@tecnorte.dev', role: 'TECHNICIAN', branch: MAIN },
      { name: 'Rafaela Dias', email: 'rafaela@tecnorte.dev', role: 'TECHNICIAN', branch: ALDEOTA },
      { name: 'Beatriz Ramos', email: 'atendente@tecnorte.dev', role: 'ATTENDANT', branch: ALDEOTA },
    ],
    orders: TECNORTE,
  },
  {
    name: 'Eletrolar Recife',
    slug: 'eletrolar',
    document: '98.765.432/0001-10',
    branches: [{ name: 'Matriz', phone: '(81) 3333-4000', address: 'Rua da Aurora, 500, Boa Vista', city: 'Recife', state: 'PE', zipCode: '50050-000', latitude: -8.059616, longitude: -34.881028 }],
    team: [
      { name: 'Diego Andrade', email: 'admin@eletrolar.dev', role: 'ADMIN' },
      { name: 'Paulo Reis', email: 'tecnico@eletrolar.dev', role: 'TECHNICIAN' },
    ],
    orders: ELETROLAR,
  },
]
