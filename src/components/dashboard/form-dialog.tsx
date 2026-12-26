'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { formValues, useChange } from '@/lib/api';

interface Props {
  trigger: React.ReactNode;
  title: string;
  description?: string;
  submit?: string;
  destructive?: boolean;
  /** builds the request from the submitted form values */
  request: (values: Record<string, string>) => { path: string; method?: string; body?: unknown };
  success?: string;
  children?: React.ReactNode;
}

/** Dialog with a form (or just a confirmation) that closes after a successful request. */
export function FormDialog({
  trigger,
  title,
  description,
  submit = 'Save',
  destructive,
  request,
  success = 'Saved',
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const change = useChange(() => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className={description ? '' : 'sr-only'}>
          {description ?? title}
        </DialogDescription>
        <form
          className="mt-4 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            change.mutate({ ...request(formValues(e.currentTarget)), success } as never);
          }}
        >
          {children}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'default'}
              disabled={change.isPending}
            >
              {change.isPending && <Loader2 className="animate-spin" />}
              {submit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
