import React from 'react';
import { UiIcon } from '../UiIcon';
import { cn } from '../../lib/utils';
import { TitleLabel } from '../PlayerTitle';
import { resolveQuestLabel } from '../../lib/labels';
import type { MyQuest, Quest } from '../../services/quests';
import { useTranslation } from 'react-i18next';

export type QuestProgressCardMode =
  | { kind: 'editable'; onEquip: (titleId: string | null) => void; isPending: boolean }
  | { kind: 'readonly' };

interface QuestProgressCardProps {
  quest: Quest;
  progress: MyQuest;
  selectedTitleId: string | null;
  mode: QuestProgressCardMode;
}

interface TierActionProps {
  mode: QuestProgressCardMode;
  equipped: boolean;
  titleId: string;
}

const TierAction: React.FC<TierActionProps> = ({ mode, equipped, titleId }) => {
  const { t } = useTranslation();
  if (mode.kind === 'readonly') {
    return equipped ? (
      <span className="shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border bg-slate-100 text-slate-500 border-slate-300">
        {t('quests.wasEquipped')}
      </span>
    ) : null;
  }

  return (
    <button
      type="button"
      disabled={mode.isPending}
      onClick={() => mode.onEquip(equipped ? null : titleId)}
      className={cn(
        'shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-colors disabled:opacity-50',
        equipped
          ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
          : 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20'
      )}
    >
      {equipped ? t('common.equipped') : t('common.equip')}
    </button>
  );
};

const QuestProgressBar: React.FC<{ progress: MyQuest }> = ({ progress }) => {
  const { t } = useTranslation();
  const nextThreshold = progress.tiers.find((tier) => !tier.unlocked)?.threshold;

  if (nextThreshold === undefined) {
    return (
      <div className="space-y-1">
        <div className="text-xs font-bold text-emerald-600">{t('quests.completed')}</div>
        <div className="h-2 rounded-full bg-emerald-400" />
      </div>
    );
  }

  const percent = Math.min(100, (progress.progress / nextThreshold) * 100);

  return (
    <div className="space-y-1">
      <div className="text-xs font-bold text-slate-500">
        {t('quests.progressToNext', { progress: progress.progress, threshold: nextThreshold })}
      </div>
      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export const QuestProgressCard: React.FC<QuestProgressCardProps> = ({
  quest,
  progress,
  selectedTitleId,
  mode,
}) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border-2 border-slate-100 bg-slate-50 p-4 space-y-3">
      <h3 className="font-bold text-slate-700">{resolveQuestLabel(quest.id, t)}</h3>
      <QuestProgressBar progress={progress} />
      <div className="space-y-2">
        {quest.tiers.map((tier) => {
          const tierProgress = progress.tiers.find((t) => t.threshold === tier.threshold);
          const unlocked = tierProgress?.unlocked ?? false;
          const equipped = unlocked && tier.title.id === selectedTitleId;

          return (
            <div
              key={tier.threshold}
              className={cn(
                'flex items-center justify-between gap-2 px-3 py-2 rounded-xl',
                unlocked ? 'bg-white border border-slate-200' : 'bg-slate-100'
              )}
            >
              <TitleLabel title={tier.title} locked={!unlocked} className="text-sm" />
              {unlocked ? (
                <TierAction mode={mode} equipped={equipped} titleId={tier.title.id} />
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-slate-400">
                  <UiIcon name="target" />
                  {tier.threshold}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
