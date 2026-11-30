import { MemoryRouter } from 'react-router';
import { Navbar1 } from '@/components/ui/navbar-1';

/** The component with its default site data. The site itself renders it from app.tsx. */
const Demo = () => {
  return (
    <MemoryRouter>
      <Navbar1 />
    </MemoryRouter>
  );
};

export { Demo };
