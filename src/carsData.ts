export interface CarData {
  make: string;
  model: string;
  year: string;
  price: string;
  color: string;
  subtitle: string;
  mileage: string;
  horsepower: string;
  // -> INSERT YOUR MANUAL 3D MODEL PATH HERE <-
  // Example: '/assets/models/my_car.glb'
  modelUrl: string;
}

export const CARS_DATA: CarData[] = [
  {
    make: 'Ferrari',
    model: 'Enzo',
    year: '2002',
    price: '3,299,995',
    color: '#ff0000',
    subtitle: 'One of the last true analogue supercars',
    mileage: '12,450 mi',
    horsepower: '651 HP',
    // CHANGE THIS PATH TO YOUR FERRARI MODEL:
    modelUrl: '/2002_ferrari_enzo-v1.glb',
  },
  {
    make: 'Porsche',
    model: '911 GT3',
    year: '2023',
    price: '289,995',
    color: '#060901ff',
    subtitle: 'Track ready performance',
    mileage: '3,200 mi',
    horsepower: '502 HP',
    // CHANGE THIS PATH TO YOUR PORSCHE MODEL:
    modelUrl: '/porshe_white-v1.glb',
  },
  {
    make: 'Lamborghini',
    model: 'Aventador',
    year: '2021',
    price: '450,000',
    color: '#e9570fff',
    subtitle: 'V12 naturally aspirated monster',
    mileage: '8,100 mi',
    horsepower: '769 HP',
    // CHANGE THIS PATH TO YOUR LAMBORGHINI MODEL:
    modelUrl: '/lamborghini.glb',
  },
  {
    make: 'Ferrari',
    model: '918',
    year: '2015',
    price: '1,690,00',
    color: '#05d7f8ff',
    subtitle: 'Spyder',
    mileage: '1,800 mi',
    horsepower: '1,500 HP',
    // CHANGE THIS PATH TO YOUR KOENIGSEGG MODEL:
    modelUrl: '/koenigsegg.glb',
  }
];
