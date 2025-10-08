import { ColorSchemeToggle } from '../components/ColorSchemeToggle/ColorSchemeToggle';
import { Welcome } from '../components/Welcome/Welcome';
import { MilestoneSidebar } from '../components/MilestoneSidebar';

export default function HomePage() {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <div style={{
        width: '300px',
        borderRight: '1px solid var(--mantine-color-default-border)',
        backgroundColor: 'var(--mantine-color-default)',
      }}>
        <MilestoneSidebar />
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: 'var(--mantine-spacing-md)' }}>
        <Welcome />
        <ColorSchemeToggle />
      </div>
    </div>
  );
}
