'use client';

import { ArrowDown, ArrowUp, Loader2, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/widgets';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Page, useChange, useData } from '@/lib/api';
import { getApiErrorMessage, uploadFiles } from '@/lib/apiClient';
import { DEFAULT_HERO } from './default-hero';
import { measureImage } from './measure';
import { ShoeImage, shoeRatio } from './shoe-image';
import { SneakerHero } from './sneaker-hero';
import { type HeroConfig, type Slide, THEME_KEYS, type ThemeKey } from './types';

/** Plain words for the 15 theme colours */
const COLOUR_LABELS: Record<ThemeKey, string> = {
  bgA: 'Background',
  bgB: 'Light band',
  bgDeep: 'Top shade',
  glow: 'Glow',
  ink: 'Text',
  sub: 'Small text',
  esp: 'Dark fill',
  gold: 'Pill text',
  burnt: 'New dot',
  tip: 'Accent',
  pale: 'Heading',
  sh: 'Shadow',
  disc: 'Thumbnail',
  keyInk: 'Icons',
  hexS: 'Hexagon line',
};

/** Text settings shown in the "Page text" card: [key, label] */
const TEXT_FIELDS = [
  ['heading', 'Big heading'],
  ['category', 'Category label'],
  ['accountLabel', 'Greeting'],
  ['badge', 'Badge (empty = hide)'],
  ['descriptionLine1', 'Description line 1'],
  ['descriptionLine2', 'Description line 2'],
  ['deliveryText', 'Delivery bar text'],
] as const;

const SWITCHES = [
  ['enabled', 'Show the hero on the home page'],
  ['autoplay', 'Change shoes automatically'],
  ['wheelSteps', 'Mouse wheel changes shoes'],
] as const;

export function HeroEditor() {
  const saved = useData<HeroConfig | null>('/storefront/hero');
  if (saved.isPending) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return <Editor initial={saved.data ?? DEFAULT_HERO} />;
}

function Editor({ initial }: { initial: HeroConfig }) {
  const [hero, setHero] = useState<HeroConfig>(initial);
  const [selected, setSelected] = useState(0);
  const [uploading, setUploading] = useState(false);
  const products = useData<Page>('/products', { limit: 100 });
  const save = useChange();

  const slide = hero.slides[selected] as Slide;

  /** change one setting of the whole hero */
  const update = (changes: Partial<HeroConfig>) => setHero((old) => ({ ...old, ...changes }));

  /** change the selected slide */
  const updateSlide = (changes: Partial<Slide>) =>
    setHero((old) => ({
      ...old,
      slides: old.slides.map((item, i) => (i === selected ? { ...item, ...changes } : item)),
    }));

  const moveSlide = (direction: number) => {
    const target = selected + direction;
    if (target < 0 || target >= hero.slides.length) return;
    const slides = [...hero.slides];
    [slides[selected], slides[target]] = [slides[target] as Slide, slides[selected] as Slide];
    update({ slides });
    setSelected(target);
  };

  /** a new slide starts as a copy of the selected one */
  const addSlide = () => {
    update({ slides: [...hero.slides, { ...slide, name: `${slide.name} 2`.slice(0, 30) }] });
    setSelected(hero.slides.length);
  };

  const removeSlide = () => {
    update({ slides: hero.slides.filter((_, i) => i !== selected), startIndex: 0 });
    setSelected(Math.max(0, selected - 1));
  };

  const uploadPhoto = async (file: File) => {
    setUploading(true);
    try {
      const size = await measureImage(file);
      const [uploaded] = await uploadFiles([file], 'hero');
      if (uploaded) updateSlide({ image: uploaded.url, ...size });
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
    setUploading(false);
  };

  const publish = () =>
    save.mutate({
      path: '/storefront/hero',
      method: 'PUT',
      body: hero,
      success: 'Home page updated',
    });

  return (
    <>
      <PageHeader
        title="Home hero"
        description="Change the slides, photos, colours and text of the home page."
      >
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setHero(DEFAULT_HERO);
              setSelected(0);
            }}
          >
            <RotateCcw />
            Reset
          </Button>
          <Button onClick={publish} disabled={save.isPending}>
            {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
            Save
          </Button>
        </div>
      </PageHeader>

      {/* live preview of what is being edited */}
      <SneakerHero
        key={`${selected}-${hero.slides.length}`}
        config={{ ...hero, startIndex: selected }}
        preview
      />

      <div className="grid items-start gap-4 lg:grid-cols-[18rem_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Slides ({hero.slides.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="max-h-96 space-y-1 overflow-y-auto">
              {hero.slides.map((item, i) => (
                <button
                  type="button"
                  // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat
                  key={i}
                  onClick={() => setSelected(i)}
                  className={`flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm ${i === selected ? 'bg-accent font-semibold' : 'hover:bg-muted'}`}
                >
                  <span className="w-14 shrink-0">
                    <span
                      className="relative block overflow-hidden [&_img]:absolute [&_img]:max-w-none"
                      style={{ paddingTop: `${100 / shoeRatio(item)}%` }}
                    >
                      <ShoeImage key={item.image} slide={item} width={420} />
                    </span>
                  </span>
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 border-t border-border pt-3">
              <Button
                size="icon"
                variant="outline"
                aria-label="Move up"
                onClick={() => moveSlide(-1)}
              >
                <ArrowUp />
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label="Move down"
                onClick={() => moveSlide(1)}
              >
                <ArrowDown />
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label="Delete slide"
                disabled={hero.slides.length <= 1}
                onClick={removeSlide}
              >
                <Trash2 />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={hero.slides.length >= 30}
                onClick={addSlide}
              >
                <Plus />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Slide {selected + 1}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Model name">
              <Input
                value={slide.name}
                maxLength={30}
                onChange={(e) => updateSlide({ name: e.target.value })}
              />
            </Field>
            <Field label="Colourway">
              <Input
                value={slide.colourway}
                maxLength={30}
                onChange={(e) => updateSlide({ colourway: e.target.value })}
              />
            </Field>
            <Field label="Price (৳)">
              <Input
                type="number"
                min={0}
                value={slide.price}
                onChange={(e) => updateSlide({ price: Number(e.target.value) })}
              />
            </Field>
            <Field label="Product added by “Add to bag”">
              <NativeSelect
                value={slide.productId}
                onChange={(e) => updateSlide({ productId: e.target.value })}
              >
                <option value="">None (opens the shop)</option>
                {products.data?.data.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field
              label="Photo"
              hint={
                uploading ? 'Uploading…' : 'Transparent PNG or WebP. It is cropped automatically.'
              }
            >
              <Input
                type="file"
                accept="image/png,image/webp,image/jpg,image/jpeg"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadPhoto(file);
                }}
              />
            </Field>
            <label className="flex items-center gap-2 self-center text-sm">
              <input
                type="checkbox"
                checked={slide.isNew}
                onChange={(e) => updateSlide({ isNew: e.target.checked })}
              />
              Show the “new” dot
            </label>

            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">Colours of this slide</legend>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {THEME_KEYS.map((key) => (
                  <label
                    key={key}
                    className="flex flex-col items-center gap-1 text-xs text-muted-foreground"
                  >
                    <input
                      type="color"
                      className="h-9 w-full cursor-pointer rounded-md border border-border bg-transparent"
                      value={slide.theme[key]}
                      onChange={(e) =>
                        updateSlide({ theme: { ...slide.theme, [key]: e.target.value } })
                      }
                    />
                    {COLOUR_LABELS[key]}
                  </label>
                ))}
              </div>
            </fieldset>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Page text and behaviour</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map(([key, label]) => (
            <Field key={key} label={label}>
              <Input
                value={hero[key]}
                maxLength={80}
                onChange={(e) => update({ [key]: e.target.value })}
              />
            </Field>
          ))}
          {hero.features.map((feature, i) => {
            const setFeature = (changes: Partial<typeof feature>) =>
              update({
                features: hero.features.map((f, n) => (n === i ? { ...f, ...changes } : f)),
              });
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: always three fixed rows
              <div key={i} className="grid grid-cols-2 gap-2">
                <Field label={`Feature ${i + 1}`}>
                  <Input
                    value={feature.title}
                    onChange={(e) => setFeature({ title: e.target.value })}
                  />
                </Field>
                <Field label="Small label">
                  <Input
                    value={feature.subtitle}
                    onChange={(e) => setFeature({ subtitle: e.target.value })}
                  />
                </Field>
              </div>
            );
          })}
          <div className="space-y-2 sm:col-span-2">
            {SWITCHES.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={hero[key]}
                  onChange={(e) => update({ [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
