import type { GenerationRow } from '../db/schema/generations';
import type { GenerationRecord } from '../domain/Generation';
import type { GenerationMode } from '../domain/GenerationMode';
import type { GenerationStatus } from '../domain/GenerationStatus';
import type { LlmProvider } from '../domain/LlmProvider';

export class GenerationRowMapper {
  public static toRecord(row: GenerationRow): GenerationRecord {
    return {
      id: row.id,
      userId: row.userId,
      mode: row.mode as GenerationMode,
      provider: row.provider as LlmProvider,
      inputs: GenerationRowMapper.parseObject(row.inputsJson),
      output: row.output,
      tags: GenerationRowMapper.parseTags(row.tagsJson),
      notes: row.notes,
      status: row.status as GenerationStatus,
      nextFollowupAt: row.nextFollowupAt ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private static parseObject(json: string): Readonly<Record<string, unknown>> {
    try {
      const parsed: unknown = JSON.parse(json);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      return {};
    } catch {
      return {};
    }
  }

  private static parseTags(json: string): ReadonlyArray<string> {
    try {
      const parsed: unknown = JSON.parse(json);
      if (Array.isArray(parsed)) return parsed.filter((v): v is string => typeof v === 'string');
      return [];
    } catch {
      return [];
    }
  }
}
