import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import Button from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import DangersReponse from '@/components/intervention/DangersReponse'
import DangersMaitrisesQuestion, { type ReponseDangers } from '@/components/permitTravail/DangersMaitrisesQuestion'
import EngagementSection, { emptyEvaluation, type EvaluationData } from '@/components/permitTravail/EngagementSection'
import { getDangersFormIssue } from '@/features/permitTravail/utils/dangersEvaluation'
import ListPageSkeleton from '@/components/ui/ListPageSkeleton'
import { useInterventionDetail, useIntervention } from '@/features/intervention/hooks/useIntervention'
import { usePermitTravailDetail } from '@/features/permitTravail/hooks/usePermitTravail'
import { usePermission } from '@/features/auth/usePermission'
import { TYPE_PERMIT_LABELS } from '@/types/permitTravail'

const nonEmptyEvaluations = (entries: EvaluationData[]) =>
  entries.filter((e) => e.dangers.trim() || e.moyensMaitrise.trim() || e.evaluationPreliminaire || e.evaluationFinale)

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="w-48 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value ?? '—'}</dd>
    </div>
  )
}

export default function EvaluationRisquePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const canValider = usePermission('intervention.valider_evaluation')
  const canViewSuivis = usePermission('suivi_journalier.view')

  const {
    data: intervention,
    isLoading: loadingIntervention,
    isError: errorIntervention,
  } = useInterventionDetail(id ?? '')

  const {
    data: permit,
    isLoading: loadingPermit,
  } = usePermitTravailDetail(intervention?.permitTravailId ?? '')

  const { validerEvaluation, isValidating } = useIntervention()

  const [reponse, setReponse] = useState<ReponseDangers | null>(null)
  const [evaluations, setEvaluations] = useState<EvaluationData[]>([emptyEvaluation()])

  const isLoading = loadingIntervention || loadingPermit

  if (isLoading) {
    return <ListPageSkeleton withStatStrip={false} />
  }

  if (errorIntervention || !intervention) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-gray-500">
        <AlertTriangle className="h-12 w-12 text-gray-300" />
        <p>{t('intervention.pages.evaluationRisque.notFound')}</p>
        <Button variant="outline" onClick={() => navigate('/permits-travail')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('intervention.pages.evaluationRisque.backToPermits')}
        </Button>
      </div>
    )
  }

  const isComplete = ['EVALUATION_COMPLETE', 'EN_COURS', 'TERMINEE'].includes(intervention.statut)

  const issue = reponse === 'non' ? getDangersFormIssue(evaluations) : null

  const handleAvancement = async () => {
    if (!id || reponse === null || issue !== null) return
    try {
      await validerEvaluation(id, {
        dangersMaitrises: reponse === 'oui',
        evaluationDangers: reponse === 'non' ? nonEmptyEvaluations(evaluations) : null,
      })
      if (canViewSuivis) navigate(`/interventions/${id}/suivis`)
    } catch {
      // Le message d'erreur est déjà affiché par le hook.
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('intervention.pages.evaluationRisque.title')}
        description={t('intervention.pages.evaluationRisque.description')}
        actions={
          <Button
            variant="outline"
            onClick={() =>
              navigate(
                intervention.permitTravailId
                  ? `/permits-travail/${intervention.permitTravailId}`
                  : '/permits-travail',
              )
            }
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('intervention.pages.evaluationRisque.backToPermit')}
          </Button>
        }
      />

      {/* Section 1 — Résumé permis */}
      {permit && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-800">
              {t('intervention.pages.evaluationRisque.permitSummary.title')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <InfoRow
                label={t('intervention.pages.evaluationRisque.permitSummary.reference')}
                value={
                  <Link
                    to={`/permits-travail/${permit.id}`}
                    className="font-mono font-semibold text-blue-700 hover:underline"
                  >
                    {permit.reference}
                  </Link>
                }
              />
              <InfoRow label={t('intervention.pages.evaluationRisque.permitSummary.type')} value={TYPE_PERMIT_LABELS[permit.typePermis]} />
              <InfoRow label={t('intervention.pages.evaluationRisque.permitSummary.site')} value={permit.codeSite} />
              <InfoRow
                label={t('intervention.pages.evaluationRisque.permitSummary.period')}
                value={
                  <span>
                    {permit.dateDebutPrevue ? new Date(permit.dateDebutPrevue).toLocaleDateString('fr-FR') : '—'}
                    {' → '}
                    {permit.dateFinPrevue ? new Date(permit.dateFinPrevue).toLocaleDateString('fr-FR') : '—'}
                  </span>
                }
              />
              {permit.planPreventionId && (
                <InfoRow
                  label={t('intervention.pages.evaluationRisque.permitSummary.planPrevention')}
                  value={
                    <Link
                      to={`/prevention/${permit.planPreventionId}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      {t('intervention.pages.evaluationRisque.permitSummary.viewPlan')}
                    </Link>
                  }
                />
              )}
              <InfoRow
                label={t('intervention.pages.evaluationRisque.permitSummary.evaluationStatus')}
                value={
                  isComplete ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('intervention.pages.shared.statut.evaluationComplete')}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {t('intervention.pages.shared.statut.enPreparation')}
                    </span>
                  )
                }
              />
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Section 2 — Question de contrôle sur les dangers */}
      {!isComplete && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <DangersMaitrisesQuestion value={reponse} onChange={setReponse} disabled={!canValider} />
            {reponse === 'non' && (
              <EngagementSection
                checked={false}
                onChange={() => {}}
                evaluations={evaluations}
                onEvaluationsChange={setEvaluations}
                showCertification={false}
                hideSaveButton
                evaluationError={issue ? t(`intervention.pages.evaluationRisque.dangersIssue.${issue}`) : null}
              />
            )}
            {canValider && (
              <Button
                onClick={() => void handleAvancement()}
                disabled={reponse === null || issue !== null || isValidating}
              >
                {isValidating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                {t('intervention.pages.evaluationRisque.advance')}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {isComplete && (
        <Card>
          <CardContent className="pt-6">
            {intervention.dangersMaitrises != null && (
              <div className="mb-4 border-b border-gray-100 pb-4">
                <DangersReponse
                  maitrises={intervention.dangersMaitrises}
                  evaluation={intervention.evaluationDangers}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-green-700">
                <CheckCircle2 className="h-6 w-6 shrink-0" />
                <div>
                  <p className="font-semibold">{t('intervention.pages.evaluationRisque.complete.title')}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {t('intervention.pages.evaluationRisque.complete.description')}
                  </p>
                </div>
              </div>
              {canViewSuivis && (
                <Button onClick={() => navigate(`/interventions/${id}/suivis`)}>
                  <ArrowRight className="mr-2 h-4 w-4" />
                  {t('intervention.pages.evaluationRisque.advance')}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
