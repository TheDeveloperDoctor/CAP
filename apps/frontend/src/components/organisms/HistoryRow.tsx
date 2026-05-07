import { useState } from 'react';
import { Button } from '../atoms/Button';
import { Select } from '../atoms/Select';
import { TextArea } from '../atoms/TextArea';
import { TextInput } from '../atoms/TextInput';
import { CopyButton } from '../atoms/CopyButton';
import {
  GENERATION_STATUSES,
  STATUS_LABELS,
  type GenerationItem,
  type GenerationStatus,
  type UpdatePayload,
} from '../../domain/HistoryDtos';
import { MODE_LABELS } from '../../domain/GenerationMode';

const STATUS_OPTIONS = GENERATION_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }));

export interface HistoryRowProps {
  item: GenerationItem;
  onUpdate(id: string, patch: UpdatePayload): Promise<void>;
  onDelete(id: string): Promise<void>;
}

function toIsoLocal(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

function fromIsoLocal(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function HistoryRow({ item, onUpdate, onDelete }: HistoryRowProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [tagsText, setTagsText] = useState(item.tags.join(', '));
  const [notes, setNotes] = useState(item.notes);
  const [followup, setFollowup] = useState(toIsoLocal(item.nextFollowupAt));
  const [saving, setSaving] = useState(false);
  const overdue =
    item.nextFollowupAt !== null &&
    new Date(item.nextFollowupAt).getTime() <= Date.now() &&
    item.status !== 'won' &&
    item.status !== 'dead';

  const onStatus = async (next: GenerationStatus): Promise<void> => {
    setSaving(true);
    try {
      await onUpdate(item.id, { status: next });
    } finally {
      setSaving(false);
    }
  };

  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      await onUpdate(item.id, {
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t.length > 0),
        notes,
        nextFollowupAt: fromIsoLocal(followup),
      });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (): Promise<void> => {
    if (!window.confirm('Delete this entry permanently from the list?')) return;
    await onDelete(item.id);
  };

  return (
    <article className={`cap-row ${overdue ? 'cap-row--overdue' : ''}`.trim()}>
      <header className="cap-row__head">
        <div className="cap-row__meta">
          <span className="cap-row__mode">{MODE_LABELS[item.mode]}</span>
          <span className="cap-row__provider">{item.provider}</span>
          <span className="cap-row__date">{new Date(item.createdAt).toLocaleString()}</span>
          {overdue ? <span className="cap-row__badge">Overdue</span> : null}
        </div>
        <Select
          label="Status"
          value={item.status}
          options={STATUS_OPTIONS}
          onChange={(e) => void onStatus(e.target.value as GenerationStatus)}
        />
      </header>
      <pre className="cap-row__output">{item.output}</pre>
      <div className="cap-row__actions">
        <CopyButton text={item.output} />
        <Button variant="ghost" onClick={() => setOpen((v) => !v)}>
          {open ? 'Hide details' : 'Edit details'}
        </Button>
      </div>
      {open ? (
        <div className="cap-row__edit">
          <TextInput
            label="Tags (comma-separated)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
          />
          <TextInput
            label="Next follow-up at"
            type="datetime-local"
            value={followup}
            onChange={(e) => setFollowup(e.target.value)}
          />
          <TextArea
            label="Notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <details className="cap-row__inputs">
            <summary>Original inputs</summary>
            <pre>{JSON.stringify(item.inputs, null, 2)}</pre>
          </details>
          <div className="cap-row__edit-actions">
            <Button onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
            <Button variant="ghost" onClick={remove} disabled={saving}>
              Delete
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
