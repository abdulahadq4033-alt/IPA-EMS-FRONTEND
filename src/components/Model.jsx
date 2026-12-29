import { BaseModel } from './Base.jsx';
import { SolarModel, WindModel, ThermalModel, BatteryModel } from './Generation.jsx';
import {
  HospitalModel, ResidentialModel, SchoolModel, ShoppingModel,
  GovernmentModel, IndustrialModel, WaterPumpModel, EVChargingModel,
} from './CityCluster.jsx';
import {
  ESP32Model, ULN2803Model, INA219Model, LEDTerminalsModel, PowerSupplyModel,
} from './Electronics.jsx';
import { B } from './primitives.jsx';

function FallbackModel({ color }) {
  return (
    <group>
      <B s={[1.6, 1.4, 1.6]} p={[0, 0.7, 0]} c={color || '#64748b'} />
      <B s={[1.8, 0.12, 1.8]} p={[0, 1.46, 0]} c="#334155" />
    </group>
  );
}

export function Model({ type, color }) {
  switch (type) {
    case 'base': return <BaseModel />;
    case 'solar': return <SolarModel color={color} />;
    case 'wind': return <WindModel color={color} />;
    case 'thermal': return <ThermalModel color={color} />;
    case 'battery': return <BatteryModel color={color} />;
    case 'hospital': return <HospitalModel color={color} />;
    case 'residential': return <ResidentialModel color={color} />;
    case 'school': return <SchoolModel color={color} />;
    case 'shopping': return <ShoppingModel color={color} />;
    case 'govoffice': return <GovernmentModel color={color} />;
    case 'industrial': return <IndustrialModel color={color} />;
    case 'waterpump': return <WaterPumpModel color={color} />;
    case 'evcharging': return <EVChargingModel color={color} />;
    case 'esp32': return <ESP32Model color={color} />;
    case 'uln2803': return <ULN2803Model color={color} />;
    case 'ina219': return <INA219Model color={color} />;
    case 'ledterm': return <LEDTerminalsModel color={color} />;
    case 'powersupply': return <PowerSupplyModel color={color} />;
    default: return <FallbackModel color={color} />;
  }
}
