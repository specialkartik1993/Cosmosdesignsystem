import * as React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import {
  Input, Textarea, Label, Badge, Card, CardContent, Separator, Skeleton, Checkbox, Switch, Button,
} from '../index';

/**
 * The package supports React 18 and 19. React 18 drops `ref` on plain function
 * components, so every component that renders a DOM element must forward it.
 */
function expectRef<T extends HTMLElement>(ctor: { new (): T }, element: (ref: React.Ref<T>) => React.ReactElement) {
  const ref = React.createRef<T>();
  render(element(ref));
  expect(ref.current).toBeInstanceOf(ctor);
}

describe('ref forwarding', () => {
  it('Input', () => expectRef(HTMLInputElement, (ref) => <Input ref={ref} />));
  it('Textarea', () => expectRef(HTMLTextAreaElement, (ref) => <Textarea ref={ref} />));
  it('Label', () => expectRef(HTMLLabelElement, (ref) => <Label ref={ref}>Name</Label>));
  it('Badge', () => expectRef(HTMLSpanElement, (ref) => <Badge ref={ref}>New</Badge>));
  it('Card', () => expectRef(HTMLDivElement, (ref) => <Card ref={ref}><CardContent>x</CardContent></Card>));
  it('Separator', () => expectRef(HTMLDivElement, (ref) => <Separator ref={ref} />));
  it('Skeleton', () => expectRef(HTMLDivElement, (ref) => <Skeleton ref={ref} />));
  it('Checkbox', () => expectRef(HTMLButtonElement, (ref) => <Checkbox ref={ref} />));
  it('Switch', () => expectRef(HTMLButtonElement, (ref) => <Switch ref={ref} />));
  it('Button', () => expectRef(HTMLButtonElement, (ref) => <Button ref={ref}>Go</Button>));
});
