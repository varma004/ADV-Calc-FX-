export interface ConstantItem {
  symbol: string;
  token: string;
  name: string;
  value: number;
  displayValue: string;
  unit: string;
  category: 'Universal' | 'Atomic' | 'Electromagnetic' | 'Physico-Chemical';
}

export const SCIENTIFIC_CONSTANTS: ConstantItem[] = [
  { symbol: 'c', token: '_c', name: 'Speed of light in vacuum', value: 299792458, displayValue: '2.99792458 × 10⁸', unit: 'm/s', category: 'Universal' },
  { symbol: 'h', token: '_h', name: 'Planck constant', value: 6.62607015e-34, displayValue: '6.62607015 × 10⁻³⁴', unit: 'J·s', category: 'Universal' },
  { symbol: 'ħ', token: '_hbar', name: 'Reduced Planck constant', value: 1.054571817e-34, displayValue: '1.054571817 × 10⁻³⁴', unit: 'J·s', category: 'Universal' },
  { symbol: 'G', token: '_G', name: 'Newtonian constant of gravitation', value: 6.6743e-11, displayValue: '6.67430 × 10⁻¹¹', unit: 'm³/(kg·s²)', category: 'Universal' },
  { symbol: 'g', token: '_g', name: 'Standard gravity acceleration', value: 9.80665, displayValue: '9.80665', unit: 'm/s²', category: 'Universal' },
  { symbol: 'φ', token: 'φ', name: 'Golden ratio', value: 1.61803398875, displayValue: '1.61803398875', unit: '', category: 'Universal' },
  { symbol: 'e', token: 'e', name: "Euler's number", value: Math.E, displayValue: '2.71828182846', unit: '', category: 'Universal' },
  { symbol: 'π', token: 'π', name: 'Archimedes constant pi', value: Math.PI, displayValue: '3.14159265359', unit: '', category: 'Universal' },
  { symbol: 'mₑ', token: '_me', name: 'Electron mass', value: 9.1093837015e-31, displayValue: '9.1093837015 × 10⁻³¹', unit: 'kg', category: 'Atomic' },
  { symbol: 'mₚ', token: '_mp', name: 'Proton mass', value: 1.67262192369e-27, displayValue: '1.67262192369 × 10⁻²⁷', unit: 'kg', category: 'Atomic' },
  { symbol: 'mₙ', token: '_mn', name: 'Neutron mass', value: 1.67492749804e-27, displayValue: '1.67492749804 × 10⁻²⁷', unit: 'kg', category: 'Atomic' },
  { symbol: 'qₑ', token: '_qe', name: 'Elementary charge', value: 1.602176634e-19, displayValue: '1.602176634 × 10⁻¹⁹', unit: 'C', category: 'Electromagnetic' },
  { symbol: 'ε₀', token: '_eps0', name: 'Vacuum electric permittivity', value: 8.8541878128e-12, displayValue: '8.8541878128 × 10⁻¹²', unit: 'F/m', category: 'Electromagnetic' },
  { symbol: 'μ₀', token: '_mu0', name: 'Vacuum magnetic permeability', value: 1.25663706212e-6, displayValue: '1.25663706212 × 10⁻⁶', unit: 'N/A²', category: 'Electromagnetic' },
  { symbol: 'kB', token: '_kB', name: 'Boltzmann constant', value: 1.380649e-23, displayValue: '1.380649 × 10⁻²³', unit: 'J/K', category: 'Physico-Chemical' },
  { symbol: 'NA', token: '_NA', name: 'Avogadro constant', value: 6.02214076e23, displayValue: '6.02214076 × 10²³', unit: 'mol⁻¹', category: 'Physico-Chemical' },
  { symbol: 'R', token: '_R', name: 'Molar gas constant', value: 8.314462618, displayValue: '8.314462618', unit: 'J/(mol·K)', category: 'Physico-Chemical' },
  { symbol: 'σ', token: '_sigma', name: 'Stefan-Boltzmann constant', value: 5.670374419e-8, displayValue: '5.670374419 × 10⁻⁸', unit: 'W/(m²·K⁴)', category: 'Physico-Chemical' },
];

export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export interface UnitCategory {
  id: string;
  name: string;
  units: UnitDef[];
}

const lin = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    name: 'Length',
    units: [
      lin('m', 'Meter', 'm', 1),
      lin('km', 'Kilometer', 'km', 1000),
      lin('cm', 'Centimeter', 'cm', 0.01),
      lin('mm', 'Millimeter', 'mm', 0.001),
      lin('um', 'Micrometer', 'µm', 1e-6),
      lin('nm', 'Nanometer', 'nm', 1e-9),
      lin('in', 'Inch', 'in', 0.0254),
      lin('ft', 'Foot', 'ft', 0.3048),
      lin('yd', 'Yard', 'yd', 0.9144),
      lin('mi', 'Mile', 'mi', 1609.344),
      lin('nmi', 'Nautical mile', 'nmi', 1852),
    ],
  },
  {
    id: 'mass',
    name: 'Mass',
    units: [
      lin('kg', 'Kilogram', 'kg', 1),
      lin('g', 'Gram', 'g', 0.001),
      lin('mg', 'Milligram', 'mg', 1e-6),
      lin('t', 'Metric ton', 't', 1000),
      lin('lb', 'Pound', 'lb', 0.45359237),
      lin('oz', 'Ounce', 'oz', 0.028349523125),
      lin('st', 'Stone', 'st', 6.35029318),
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => (v - 32) * (5 / 9), fromBase: (v) => v * (9 / 5) + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    units: [
      lin('m2', 'Square meter', 'm²', 1),
      lin('km2', 'Square km', 'km²', 1e6),
      lin('cm2', 'Square cm', 'cm²', 1e-4),
      lin('ha', 'Hectare', 'ha', 1e4),
      lin('ac', 'Acre', 'ac', 4046.8564224),
      lin('ft2', 'Square foot', 'ft²', 0.09290304),
      lin('in2', 'Square inch', 'in²', 0.00064516),
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    units: [
      lin('l', 'Liter', 'L', 1),
      lin('ml', 'Milliliter', 'mL', 0.001),
      lin('m3', 'Cubic meter', 'm³', 1000),
      lin('gal', 'US gallon', 'gal', 3.785411784),
      lin('qt', 'US quart', 'qt', 0.946352946),
      lin('pt', 'US pint', 'pt', 0.473176473),
      lin('cup', 'US cup', 'cup', 0.2365882365),
      lin('floz', 'US fl oz', 'fl oz', 0.0295735295625),
    ],
  },
  {
    id: 'velocity',
    name: 'Velocity',
    units: [
      lin('ms', 'Meter/sec', 'm/s', 1),
      lin('kmh', 'Km/hour', 'km/h', 1 / 3.6),
      lin('mph', 'Mile/hour', 'mph', 0.44704),
      lin('kn', 'Knot', 'kn', 1852 / 3600),
      lin('fps', 'Foot/sec', 'ft/s', 0.3048),
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    units: [
      lin('pa', 'Pascal', 'Pa', 1),
      lin('kpa', 'Kilopascal', 'kPa', 1000),
      lin('bar', 'Bar', 'bar', 1e5),
      lin('atm', 'Atmosphere', 'atm', 101325),
      lin('psi', 'PSI', 'psi', 6894.757293),
      lin('mmhg', 'mmHg (Torr)', 'mmHg', 133.322387),
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    units: [
      lin('j', 'Joule', 'J', 1),
      lin('kj', 'Kilojoule', 'kJ', 1000),
      lin('cal', 'Calorie', 'cal', 4.184),
      lin('kcal', 'Kilocalorie', 'kcal', 4184),
      lin('wh', 'Watt-hour', 'Wh', 3600),
      lin('kwh', 'Kilowatt-hour', 'kWh', 3.6e6),
      lin('ev', 'Electronvolt', 'eV', 1.602176634e-19),
    ],
  },
  {
    id: 'power',
    name: 'Power',
    units: [
      lin('w', 'Watt', 'W', 1),
      lin('kw', 'Kilowatt', 'kW', 1000),
      lin('mw', 'Megawatt', 'MW', 1e6),
      lin('hp', 'Horsepower', 'hp', 745.69987158),
      lin('btuh', 'BTU/hour', 'BTU/h', 0.29307107),
    ],
  },
  {
    id: 'time',
    name: 'Time',
    units: [
      lin('s', 'Second', 's', 1),
      lin('ms', 'Millisecond', 'ms', 0.001),
      lin('min', 'Minute', 'min', 60),
      lin('h', 'Hour', 'h', 3600),
      lin('d', 'Day', 'd', 86400),
      lin('wk', 'Week', 'wk', 604800),
    ],
  },
  {
    id: 'data',
    name: 'Data',
    units: [
      lin('b', 'Byte', 'B', 1),
      lin('kb', 'Kilobyte (SI)', 'KB', 1000),
      lin('mb', 'Megabyte (SI)', 'MB', 1e6),
      lin('gb', 'Gigabyte (SI)', 'GB', 1e9),
      lin('kib', 'Kibibyte', 'KiB', 1024),
      lin('mib', 'Mebibyte', 'MiB', 1048576),
      lin('gib', 'Gibibyte', 'GiB', 1073741824),
    ],
  },
  {
    id: 'angle',
    name: 'Angle',
    units: [
      lin('deg', 'Degree', '°', 1),
      lin('rad', 'Radian', 'rad', 180 / Math.PI),
      lin('grad', 'Gradian', 'ᵍ', 0.9),
      lin('rev', 'Turn / Rev', 'rev', 360),
    ],
  },
];
