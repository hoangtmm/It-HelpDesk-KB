import {
    Monitor,
    Printer,
    Network,
    Wifi,
    Mail,
    Shield,
    Server,
    Cpu,
    ShieldCheck,
    AppWindow,
    MonitorPlay,
    Camera,
    Layers,
    Lock,
    LayoutGrid
} from 'lucide-react';

const icons = {
    monitor: Monitor,
    printer: Printer,
    network: Network,
    wifi: Wifi,
    mail: Mail,
    shield: Shield,
    server: Server,
    cpu: Cpu,
    'shield-check': ShieldCheck,
    'app-window': AppWindow,
    'monitor-play': MonitorPlay,
    camera: Camera,
    layers: Layers,
    lock: Lock,
    'layout-grid': LayoutGrid
};

interface CategoryIconProps {
    name: string;
    size?: number;
}

export default function CategoryIcon({
    name,
    size = 24
}: CategoryIconProps) {

    const Icon =
        icons[name as keyof typeof icons]
        || LayoutGrid;

    return (
        <Icon
            size={size}
            strokeWidth={1.8}
        />
    );
}