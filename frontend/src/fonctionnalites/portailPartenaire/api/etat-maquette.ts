import type {
  Contrat,
  Conversation,
  Evaluation,
  Message,
  Partenaire,
  Projet,
  PropositionProjet,
} from '@/domaine'
import {
  CONTRATS_MAQUETTE,
  CONVERSATIONS_MAQUETTE,
  EVALUATIONS_MAQUETTE,
  PARTENAIRE_CONNECTE,
  PROJETS_MAQUETTE,
  PROPOSITIONS_MAQUETTE,
} from './donnees-maquette'

export const etatMaquette = {
  partenaire: { ...PARTENAIRE_CONNECTE } as Partenaire,
  contrats: CONTRATS_MAQUETTE.map((contrat: Contrat) => ({ ...contrat })) as Contrat[],
  projets: PROJETS_MAQUETTE.map((projet: Projet) => ({ ...projet })) as Projet[],
  evaluations: EVALUATIONS_MAQUETTE.map(
    (evaluation: Evaluation) => ({ ...evaluation }),
  ) as Evaluation[],
  propositions: PROPOSITIONS_MAQUETTE.map(
    (proposition: PropositionProjet) => ({ ...proposition }),
  ) as PropositionProjet[],
  conversations: CONVERSATIONS_MAQUETTE.map(
    (conversation: Conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message: Message) => ({ ...message })),
    }),
  ) as Conversation[],
}