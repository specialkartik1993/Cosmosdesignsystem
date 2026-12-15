import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '../button';
import { Badge } from '../badge';
import { Alert } from '../alert';
import { Card } from '../card';
import { Input } from '../input';
import { Progress } from '../progress';
import { Switch } from '../switch';
import { Checkbox } from '../checkbox';
import { Avatar, AvatarFallback } from '../avatar';
import { Table, TableBody, TableRow, TableCell } from '../table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../tabs';
import { PricingCard } from '../pricing-card';
import { PageHeader } from '../page-header';
import { FeatureItem } from '../feature-grid';
import { palettes, typographyCombos } from '../../../context/DesignThemeContext';
import { contrastOnWhite } from '../../../context/designThemeData2027';

describe('extended variants', () => {
  it.each(['tonal', 'info', 'dark', 'gradient', 'glass', 'outline-primary', 'outline-destructive'] as const)(
    'Button variant %s renders',
    (variant) => {
      render(<Button variant={variant}>x</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'button');
    },
  );

  it.each(['2xl', 'icon-xs', 'icon-sm', 'icon-lg', 'icon-xl'] as const)('Button size %s renders', (size) => {
    render(<Button size={size} aria-label="b" />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('Badge new variants and xl size render', () => {
    render(<Badge variant="success-solid" size="xl">ok</Badge>);
    expect(screen.getByText('ok')).toHaveClass('bg-emerald-700');
  });

  it.each(['success', 'warning', 'info', 'primary', 'muted', 'outline', 'accent'] as const)('Alert %s keeps role=alert', (variant) => {
    render(<Alert variant={variant}>msg</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('msg');
  });

  it('Card variant changes classes', () => {
    render(<Card variant="elevated" radius="lg" data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveClass('shadow-lg', 'rounded-2xl');
  });

  it('Input size and variant do not clash with the native attribute', () => {
    render(<Input size="lg" variant="filled" aria-label="i" />);
    expect(screen.getByLabelText('i')).toHaveClass('h-11', 'bg-muted');
  });

  it('Progress variant colours the bar', () => {
    const { container } = render(<Progress value={40} variant="success" size="lg" aria-label="p" />);
    expect(container.querySelector('[data-slot="progress-indicator"]')).toHaveClass('bg-emerald-600');
  });

  it('Switch and Checkbox sizes keep their roles', () => {
    render(<><Switch size="lg" aria-label="s" /><Checkbox size="xl" aria-label="c" /></>);
    expect(screen.getByRole('switch')).toHaveClass('w-11');
    expect(screen.getByRole('checkbox')).toHaveClass('size-6');
  });

  it('Avatar size, shape and ring', () => {
    render(<Avatar size="xl" shape="rounded" ring="primary" data-testid="a"><AvatarFallback>KG</AvatarFallback></Avatar>);
    expect(screen.getByTestId('a')).toHaveClass('size-16', 'rounded-xl', 'ring-primary');
  });

  it('Table variant and density', () => {
    render(<Table variant="striped" density="compact" aria-label="t"><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>);
    expect(screen.getByRole('table')).toHaveClass('text-xs');
  });

  it('Tabs line variant sets data-variant and stays operable', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line"><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList>
        <TabsContent value="a">pa</TabsContent><TabsContent value="b">pb</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist')).toHaveAttribute('data-variant', 'line');
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
  });

  it('PricingCard, PageHeader and FeatureItem variants', () => {
    render(
      <>
        <PricingCard name="Pro" price="$9" features={['a']} action={<button>go</button>} variant="gradient" align="center" />
        <PageHeader title="Hello" size="xl" align="center" divider />
        <FeatureItem title="T" description="D" variant="card" />
      </>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-5xl');
    expect(screen.getByText('T')).toBeInTheDocument();
  });
});

describe('2027 themes and fonts', () => {
  it('adds 9 palettes and 7 pairings with unique ids', () => {
    expect(palettes.length).toBe(19);
    expect(typographyCombos.length).toBe(16);
    expect(new Set(palettes.map((p) => p.id)).size).toBe(palettes.length);
    expect(new Set(typographyCombos.map((c) => c.id)).size).toBe(typographyCombos.length);
  });

  it('every 2027 primary passes WCAG AA with white text', () => {
    for (const p of palettes.filter((x) => x.brand === '2027 Trends')) {
      expect(contrastOnWhite(p.primary), p.id).toBeGreaterThanOrEqual(4.5);
      expect(p.scales[0].colors).toHaveLength(10);
    }
  });
});
