--
-- PostgreSQL database dump
--

\restrict jXaNuRnIB6fI322UrQpkeeodjlasuQ5hokdVtG65hTNZszEIuLY4SwDjYg0e2pA

-- Dumped from database version 15.16 (Debian 15.16-0+deb12u1)
-- Dumped by pg_dump version 15.15 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: abonnement; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.abonnement (
    id integer NOT NULL,
    type_abonnement character varying(50),
    formule character varying(100),
    prix numeric(10,2),
    statut character varying(50) DEFAULT 'actif'::character varying
);


ALTER TABLE public.abonnement OWNER TO silverhappy;

--
-- Name: abonnement_adherent; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.abonnement_adherent (
    id integer NOT NULL,
    adherent_id integer,
    type_abonnement character varying(50) NOT NULL,
    montant numeric(10,2) NOT NULL,
    date_debut date NOT NULL,
    date_fin date,
    statut character varying(50) DEFAULT 'actif'::character varying,
    stripe_subscription_id character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.abonnement_adherent OWNER TO silverhappy;

--
-- Name: abonnement_adherent_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.abonnement_adherent_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.abonnement_adherent_id_seq OWNER TO silverhappy;

--
-- Name: abonnement_adherent_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.abonnement_adherent_id_seq OWNED BY public.abonnement_adherent.id;


--
-- Name: abonnement_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.abonnement_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.abonnement_id_seq OWNER TO silverhappy;

--
-- Name: abonnement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.abonnement_id_seq OWNED BY public.abonnement.id;


--
-- Name: abonnement_prestataire; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.abonnement_prestataire (
    id integer NOT NULL,
    prestataire_id integer NOT NULL,
    type_abonnement character varying(50) NOT NULL,
    montant_mensuel numeric(10,2) NOT NULL,
    statut character varying(20) DEFAULT 'en_attente'::character varying NOT NULL,
    date_debut timestamp without time zone DEFAULT now(),
    date_fin timestamp without time zone
);


ALTER TABLE public.abonnement_prestataire OWNER TO silverhappy;

--
-- Name: abonnement_prestataire_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.abonnement_prestataire_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.abonnement_prestataire_id_seq OWNER TO silverhappy;

--
-- Name: abonnement_prestataire_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.abonnement_prestataire_id_seq OWNED BY public.abonnement_prestataire.id;


--
-- Name: adherent; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.adherent (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    prenom character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    mot_de_passe character varying(255) NOT NULL,
    telephone character varying(20),
    date_naissance date,
    adresse character varying(255),
    ville character varying(100),
    code_postal character varying(10),
    date_inscription timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    premier_login boolean DEFAULT true,
    statut character varying(50) DEFAULT 'actif'::character varying,
    onesignal_id character varying(255),
    abonnement_actif boolean DEFAULT false,
    player_id character varying(255)
);


ALTER TABLE public.adherent OWNER TO silverhappy;

--
-- Name: adherent_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.adherent_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.adherent_id_seq OWNER TO silverhappy;

--
-- Name: adherent_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.adherent_id_seq OWNED BY public.adherent.id;


--
-- Name: admin; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.admin (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    prenom character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    mot_de_passe character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'admin'::character varying,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.admin OWNER TO silverhappy;

--
-- Name: admin_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.admin_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.admin_id_seq OWNER TO silverhappy;

--
-- Name: admin_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.admin_id_seq OWNED BY public.admin.id;


--
-- Name: article; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.article (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    description text,
    prix numeric(10,2),
    stock integer DEFAULT 0
);


ALTER TABLE public.article OWNER TO silverhappy;

--
-- Name: article_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.article_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.article_id_seq OWNER TO silverhappy;

--
-- Name: article_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.article_id_seq OWNED BY public.article.id;


--
-- Name: categorie_services; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.categorie_services (
    id integer NOT NULL,
    nom character varying(100) NOT NULL
);


ALTER TABLE public.categorie_services OWNER TO silverhappy;

--
-- Name: categorie_services_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.categorie_services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.categorie_services_id_seq OWNER TO silverhappy;

--
-- Name: categorie_services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.categorie_services_id_seq OWNED BY public.categorie_services.id;


--
-- Name: commande; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.commande (
    id integer NOT NULL,
    id_adherent integer,
    date_commande timestamp without time zone DEFAULT now(),
    montant_total numeric(10,2) NOT NULL,
    statut character varying(50) DEFAULT 'en_attente'::character varying,
    stripe_session_id character varying(200)
);


ALTER TABLE public.commande OWNER TO silverhappy;

--
-- Name: commande_article; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.commande_article (
    id integer NOT NULL,
    id_commande integer,
    id_article integer,
    nom_article character varying(200),
    prix_unitaire numeric(10,2),
    quantite integer
);


ALTER TABLE public.commande_article OWNER TO silverhappy;

--
-- Name: commande_article_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.commande_article_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.commande_article_id_seq OWNER TO silverhappy;

--
-- Name: commande_article_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.commande_article_id_seq OWNED BY public.commande_article.id;


--
-- Name: commande_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.commande_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.commande_id_seq OWNER TO silverhappy;

--
-- Name: commande_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.commande_id_seq OWNED BY public.commande.id;


--
-- Name: configuration; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.configuration (
    cle character varying(50) NOT NULL,
    valeur character varying(255) NOT NULL,
    description text,
    date_modification timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.configuration OWNER TO silverhappy;

--
-- Name: conseil; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.conseil (
    id integer NOT NULL,
    titre character varying(200) NOT NULL,
    description text,
    date_publication date DEFAULT CURRENT_DATE
);


ALTER TABLE public.conseil OWNER TO silverhappy;

--
-- Name: conseil_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.conseil_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.conseil_id_seq OWNER TO silverhappy;

--
-- Name: conseil_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.conseil_id_seq OWNED BY public.conseil.id;


--
-- Name: contrat; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.contrat (
    id integer NOT NULL,
    nom character varying(100),
    date_signature date,
    date_debut date,
    date_fin date,
    statut character varying(50) DEFAULT 'en_attente'::character varying,
    montant numeric(10,2),
    id_prestataire integer,
    id_adherent integer
);


ALTER TABLE public.contrat OWNER TO silverhappy;

--
-- Name: contrat_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.contrat_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.contrat_id_seq OWNER TO silverhappy;

--
-- Name: contrat_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.contrat_id_seq OWNED BY public.contrat.id;


--
-- Name: conversation; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.conversation (
    id integer NOT NULL,
    id_adherent integer,
    sujet character varying(200),
    statut character varying(50) DEFAULT 'ouverte'::character varying,
    date_creation timestamp without time zone DEFAULT now(),
    date_derniere_message timestamp without time zone DEFAULT now()
);


ALTER TABLE public.conversation OWNER TO silverhappy;

--
-- Name: conversation_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.conversation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.conversation_id_seq OWNER TO silverhappy;

--
-- Name: conversation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.conversation_id_seq OWNED BY public.conversation.id;


--
-- Name: demande_document; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.demande_document (
    id integer NOT NULL,
    id_prestataire integer,
    type_document character varying(100) NOT NULL,
    description text,
    statut character varying(20) DEFAULT 'en_attente'::character varying,
    date_demande timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    id_admin integer
);


ALTER TABLE public.demande_document OWNER TO silverhappy;

--
-- Name: demande_document_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.demande_document_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.demande_document_id_seq OWNER TO silverhappy;

--
-- Name: demande_document_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.demande_document_id_seq OWNED BY public.demande_document.id;


--
-- Name: devis; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.devis (
    id integer NOT NULL,
    numero_devis character varying(50) NOT NULL,
    reservation_id integer NOT NULL,
    prestataire_id integer NOT NULL,
    adherent_id integer,
    montant numeric(10,2) NOT NULL,
    description text,
    statut character varying(20) DEFAULT 'en_attente'::character varying,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    validite_jours integer DEFAULT 30,
    pdf_url character varying(255)
);


ALTER TABLE public.devis OWNER TO silverhappy;

--
-- Name: devis_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.devis_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.devis_id_seq OWNER TO silverhappy;

--
-- Name: devis_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.devis_id_seq OWNED BY public.devis.id;


--
-- Name: document_prestataire; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.document_prestataire (
    id integer NOT NULL,
    id_demande_document integer,
    id_prestataire integer,
    nom_fichier character varying(255) NOT NULL,
    chemin_fichier character varying(500) NOT NULL,
    date_upload timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    statut_validation character varying(20) DEFAULT 'en_attente'::character varying,
    commentaire_admin text
);


ALTER TABLE public.document_prestataire OWNER TO silverhappy;

--
-- Name: document_prestataire_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.document_prestataire_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.document_prestataire_id_seq OWNER TO silverhappy;

--
-- Name: document_prestataire_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.document_prestataire_id_seq OWNED BY public.document_prestataire.id;


--
-- Name: evaluation; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.evaluation (
    id integer NOT NULL,
    intervention_id integer,
    note integer NOT NULL,
    commentaire text,
    date_evaluation timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.evaluation OWNER TO silverhappy;

--
-- Name: evaluation_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.evaluation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.evaluation_id_seq OWNER TO silverhappy;

--
-- Name: evaluation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.evaluation_id_seq OWNED BY public.evaluation.id;


--
-- Name: evenement; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.evenement (
    id integer NOT NULL,
    titre character varying(200) NOT NULL,
    description text,
    date_debut timestamp without time zone,
    date_fin timestamp without time zone,
    prix numeric(10,2),
    nb_places integer,
    type_evenement character varying(100)
);


ALTER TABLE public.evenement OWNER TO silverhappy;

--
-- Name: evenement_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.evenement_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.evenement_id_seq OWNER TO silverhappy;

--
-- Name: evenement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.evenement_id_seq OWNED BY public.evenement.id;


--
-- Name: facture_abonnement_adherent; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.facture_abonnement_adherent (
    id integer NOT NULL,
    adherent_id integer,
    abonnement_id integer,
    numero_facture character varying(50),
    type_abonnement character varying(50),
    montant numeric(10,2) NOT NULL,
    date_facture date NOT NULL,
    statut character varying(50) DEFAULT 'non_payee'::character varying,
    stripe_payment_intent_id character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    pdf_url character varying(255)
);


ALTER TABLE public.facture_abonnement_adherent OWNER TO silverhappy;

--
-- Name: facture_abonnement_adherent_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.facture_abonnement_adherent_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.facture_abonnement_adherent_id_seq OWNER TO silverhappy;

--
-- Name: facture_abonnement_adherent_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.facture_abonnement_adherent_id_seq OWNED BY public.facture_abonnement_adherent.id;


--
-- Name: facture_abonnement_prestataire; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.facture_abonnement_prestataire (
    id integer NOT NULL,
    numero_facture character varying(50) NOT NULL,
    prestataire_id integer NOT NULL,
    abonnement_id integer NOT NULL,
    type_abonnement character varying(50) NOT NULL,
    montant numeric(10,2) NOT NULL,
    date_facture timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    statut character varying(20) DEFAULT 'paye'::character varying,
    session_stripe_id character varying(255),
    pdf_url character varying(255)
);


ALTER TABLE public.facture_abonnement_prestataire OWNER TO silverhappy;

--
-- Name: facture_abonnement_prestataire_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.facture_abonnement_prestataire_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.facture_abonnement_prestataire_id_seq OWNER TO silverhappy;

--
-- Name: facture_abonnement_prestataire_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.facture_abonnement_prestataire_id_seq OWNED BY public.facture_abonnement_prestataire.id;


--
-- Name: facture_client; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.facture_client (
    id integer NOT NULL,
    numero_facture character varying(50) NOT NULL,
    date_facture timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    montant numeric(10,2) NOT NULL,
    statut character varying(20) DEFAULT 'impaye'::character varying,
    id_reservation integer,
    id_adherent integer,
    id_intervention integer,
    mode_paiement character varying(50),
    pdf_url character varying(255)
);


ALTER TABLE public.facture_client OWNER TO silverhappy;

--
-- Name: facture_client_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.facture_client_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.facture_client_id_seq OWNER TO silverhappy;

--
-- Name: facture_client_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.facture_client_id_seq OWNED BY public.facture_client.id;


--
-- Name: facture_fournisseur; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.facture_fournisseur (
    id integer NOT NULL,
    numero_facture character varying(50) NOT NULL,
    date_facture timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    montant numeric(10,2) NOT NULL,
    commission numeric(10,2) DEFAULT 0,
    montant_final numeric(10,2) NOT NULL,
    statut character varying(20) DEFAULT 'impaye'::character varying,
    id_reservation integer,
    id_prestataire integer,
    id_intervention integer,
    mode_paiement character varying(50),
    pdf_url character varying(255)
);


ALTER TABLE public.facture_fournisseur OWNER TO silverhappy;

--
-- Name: facture_fournisseur_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.facture_fournisseur_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.facture_fournisseur_id_seq OWNER TO silverhappy;

--
-- Name: facture_fournisseur_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.facture_fournisseur_id_seq OWNED BY public.facture_fournisseur.id;


--
-- Name: facture_prestataire; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.facture_prestataire (
    id integer NOT NULL,
    prestataire_id integer,
    mois integer NOT NULL,
    annee integer NOT NULL,
    montant_brut numeric(10,2) DEFAULT 0,
    commission_sh numeric(10,2) DEFAULT 0,
    montant_net numeric(10,2) DEFAULT 0,
    nb_interventions integer DEFAULT 0,
    date_generation timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    pdf_url character varying(255),
    CONSTRAINT facture_prestataire_mois_check CHECK (((mois >= 1) AND (mois <= 12)))
);


ALTER TABLE public.facture_prestataire OWNER TO silverhappy;

--
-- Name: facture_prestataire_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.facture_prestataire_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.facture_prestataire_id_seq OWNER TO silverhappy;

--
-- Name: facture_prestataire_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.facture_prestataire_id_seq OWNED BY public.facture_prestataire.id;


--
-- Name: inscription_evenement; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.inscription_evenement (
    id integer NOT NULL,
    id_adherent integer,
    id_evenement integer,
    date_inscription timestamp without time zone DEFAULT now(),
    statut character varying(50) DEFAULT 'inscrit'::character varying
);


ALTER TABLE public.inscription_evenement OWNER TO silverhappy;

--
-- Name: inscription_evenement_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.inscription_evenement_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.inscription_evenement_id_seq OWNER TO silverhappy;

--
-- Name: inscription_evenement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.inscription_evenement_id_seq OWNED BY public.inscription_evenement.id;


--
-- Name: intervention; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.intervention (
    id integer NOT NULL,
    reservation_id integer,
    prestataire_id integer,
    adherent_id integer,
    date_intervention timestamp without time zone,
    statut character varying(50) DEFAULT 'en_attente'::character varying,
    note_senior integer DEFAULT 0,
    commentaire_senior text,
    mode_paiement character varying(50),
    commentaire_masque boolean DEFAULT false,
    CONSTRAINT intervention_note_senior_check CHECK (((note_senior >= 0) AND (note_senior <= 5)))
);


ALTER TABLE public.intervention OWNER TO silverhappy;

--
-- Name: intervention_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.intervention_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.intervention_id_seq OWNER TO silverhappy;

--
-- Name: intervention_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.intervention_id_seq OWNED BY public.intervention.id;


--
-- Name: message; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.message (
    id integer NOT NULL,
    id_conversation integer,
    expediteur character varying(50) NOT NULL,
    contenu text NOT NULL,
    date_envoi timestamp without time zone DEFAULT now(),
    lu boolean DEFAULT false
);


ALTER TABLE public.message OWNER TO silverhappy;

--
-- Name: message_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.message_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.message_id_seq OWNER TO silverhappy;

--
-- Name: message_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.message_id_seq OWNED BY public.message.id;


--
-- Name: password_reset_token; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.password_reset_token (
    id integer NOT NULL,
    user_id integer NOT NULL,
    role character varying(20) NOT NULL,
    token character varying(64) NOT NULL,
    expiration timestamp without time zone NOT NULL,
    used boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.password_reset_token OWNER TO silverhappy;

--
-- Name: password_reset_token_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.password_reset_token_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.password_reset_token_id_seq OWNER TO silverhappy;

--
-- Name: password_reset_token_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.password_reset_token_id_seq OWNED BY public.password_reset_token.id;


--
-- Name: prestataire; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.prestataire (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    prenom character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    mot_de_passe character varying(255) NOT NULL,
    telephone character varying(20),
    siret character varying(14),
    type_service character varying(500),
    date_inscription timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    statut_profil character varying(20) DEFAULT 'en_attente'::character varying,
    entreprise character varying(100),
    adresse character varying(255),
    ville character varying(100),
    code_postal character varying(10),
    description text,
    statut character varying(50) DEFAULT 'actif'::character varying,
    abonnement_actif boolean DEFAULT false
);


ALTER TABLE public.prestataire OWNER TO silverhappy;

--
-- Name: prestataire_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.prestataire_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.prestataire_id_seq OWNER TO silverhappy;

--
-- Name: prestataire_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.prestataire_id_seq OWNED BY public.prestataire.id;


--
-- Name: prestation; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.prestation (
    id integer NOT NULL,
    nom character varying(200) NOT NULL,
    tarif numeric(10,2) NOT NULL,
    duree integer,
    description text,
    categorie character varying(100),
    id_prestataire integer,
    lieu character varying(100) DEFAULT 'domicile'::character varying,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    type_prestation character varying(50)
);


ALTER TABLE public.prestation OWNER TO silverhappy;

--
-- Name: prestation_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.prestation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.prestation_id_seq OWNER TO silverhappy;

--
-- Name: prestation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.prestation_id_seq OWNED BY public.prestation.id;


--
-- Name: reservation; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.reservation (
    id integer NOT NULL,
    date_reservation timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    date_prevu timestamp without time zone,
    statut character varying(50) DEFAULT 'en_attente'::character varying,
    id_adherent integer,
    id_prestation integer,
    id_prestataire integer,
    date_proposee timestamp without time zone
);


ALTER TABLE public.reservation OWNER TO silverhappy;

--
-- Name: reservation_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.reservation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.reservation_id_seq OWNER TO silverhappy;

--
-- Name: reservation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.reservation_id_seq OWNED BY public.reservation.id;


--
-- Name: services; Type: TABLE; Schema: public; Owner: silverhappy
--

CREATE TABLE public.services (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    tarif numeric(10,2),
    duree integer
);


ALTER TABLE public.services OWNER TO silverhappy;

--
-- Name: services_id_seq; Type: SEQUENCE; Schema: public; Owner: silverhappy
--

CREATE SEQUENCE public.services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.services_id_seq OWNER TO silverhappy;

--
-- Name: services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: silverhappy
--

ALTER SEQUENCE public.services_id_seq OWNED BY public.services.id;


--
-- Name: abonnement id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement ALTER COLUMN id SET DEFAULT nextval('public.abonnement_id_seq'::regclass);


--
-- Name: abonnement_adherent id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_adherent ALTER COLUMN id SET DEFAULT nextval('public.abonnement_adherent_id_seq'::regclass);


--
-- Name: abonnement_prestataire id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_prestataire ALTER COLUMN id SET DEFAULT nextval('public.abonnement_prestataire_id_seq'::regclass);


--
-- Name: adherent id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.adherent ALTER COLUMN id SET DEFAULT nextval('public.adherent_id_seq'::regclass);


--
-- Name: admin id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.admin ALTER COLUMN id SET DEFAULT nextval('public.admin_id_seq'::regclass);


--
-- Name: article id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.article ALTER COLUMN id SET DEFAULT nextval('public.article_id_seq'::regclass);


--
-- Name: categorie_services id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.categorie_services ALTER COLUMN id SET DEFAULT nextval('public.categorie_services_id_seq'::regclass);


--
-- Name: commande id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande ALTER COLUMN id SET DEFAULT nextval('public.commande_id_seq'::regclass);


--
-- Name: commande_article id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande_article ALTER COLUMN id SET DEFAULT nextval('public.commande_article_id_seq'::regclass);


--
-- Name: conseil id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.conseil ALTER COLUMN id SET DEFAULT nextval('public.conseil_id_seq'::regclass);


--
-- Name: contrat id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.contrat ALTER COLUMN id SET DEFAULT nextval('public.contrat_id_seq'::regclass);


--
-- Name: conversation id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.conversation ALTER COLUMN id SET DEFAULT nextval('public.conversation_id_seq'::regclass);


--
-- Name: demande_document id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.demande_document ALTER COLUMN id SET DEFAULT nextval('public.demande_document_id_seq'::regclass);


--
-- Name: devis id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis ALTER COLUMN id SET DEFAULT nextval('public.devis_id_seq'::regclass);


--
-- Name: document_prestataire id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.document_prestataire ALTER COLUMN id SET DEFAULT nextval('public.document_prestataire_id_seq'::regclass);


--
-- Name: evaluation id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.evaluation ALTER COLUMN id SET DEFAULT nextval('public.evaluation_id_seq'::regclass);


--
-- Name: evenement id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.evenement ALTER COLUMN id SET DEFAULT nextval('public.evenement_id_seq'::regclass);


--
-- Name: facture_abonnement_adherent id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_adherent ALTER COLUMN id SET DEFAULT nextval('public.facture_abonnement_adherent_id_seq'::regclass);


--
-- Name: facture_abonnement_prestataire id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_prestataire ALTER COLUMN id SET DEFAULT nextval('public.facture_abonnement_prestataire_id_seq'::regclass);


--
-- Name: facture_client id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client ALTER COLUMN id SET DEFAULT nextval('public.facture_client_id_seq'::regclass);


--
-- Name: facture_fournisseur id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur ALTER COLUMN id SET DEFAULT nextval('public.facture_fournisseur_id_seq'::regclass);


--
-- Name: facture_prestataire id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_prestataire ALTER COLUMN id SET DEFAULT nextval('public.facture_prestataire_id_seq'::regclass);


--
-- Name: inscription_evenement id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.inscription_evenement ALTER COLUMN id SET DEFAULT nextval('public.inscription_evenement_id_seq'::regclass);


--
-- Name: intervention id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.intervention ALTER COLUMN id SET DEFAULT nextval('public.intervention_id_seq'::regclass);


--
-- Name: message id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.message ALTER COLUMN id SET DEFAULT nextval('public.message_id_seq'::regclass);


--
-- Name: password_reset_token id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.password_reset_token ALTER COLUMN id SET DEFAULT nextval('public.password_reset_token_id_seq'::regclass);


--
-- Name: prestataire id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestataire ALTER COLUMN id SET DEFAULT nextval('public.prestataire_id_seq'::regclass);


--
-- Name: prestation id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestation ALTER COLUMN id SET DEFAULT nextval('public.prestation_id_seq'::regclass);


--
-- Name: reservation id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.reservation ALTER COLUMN id SET DEFAULT nextval('public.reservation_id_seq'::regclass);


--
-- Name: services id; Type: DEFAULT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.services ALTER COLUMN id SET DEFAULT nextval('public.services_id_seq'::regclass);


--
-- Data for Name: abonnement; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.abonnement (id, type_abonnement, formule, prix, statut) FROM stdin;
\.


--
-- Data for Name: abonnement_adherent; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.abonnement_adherent (id, adherent_id, type_abonnement, montant, date_debut, date_fin, statut, stripe_subscription_id, created_at, updated_at) FROM stdin;
1	20	mensuel_normal	4.00	2026-05-08	2026-06-08	actif	cs_test_a1h7CIcaNfVO4KEUcYDIDg6lCJ25ppy2NrEYg8IJoGb0ijdkfzXdAUHjr1	2026-05-08 14:08:12.616759	2026-05-08 14:08:12.616759
3	20	mensuel_normal	4.00	2026-05-09	\N	en_attente	cs_test_a17cjn9kRLGnbja1zyvlUPiSZM79zANiEcyjrnFijw0FunpOGSTvbNHvo7	2026-05-09 20:13:50.194396	2026-05-09 20:13:50.194396
2	20	mensuel_normal	4.00	2026-05-09	2026-06-09	actif	cs_test_a1QOPik9WYboXc3HRFNEdLlNZ64DedFoshh8wLJ3K5ibDgfCCYzLlJ5UHW	2026-05-09 20:13:47.999024	2026-05-09 20:13:47.999024
4	24	mensuel_normal	4.00	2026-05-12	2026-06-12	actif	cs_test_a1Vgz06Bc6RhjNjb9K0rVNWwFSNGXlg0GoWHFpBOF4qVowKGHZhIQMxd2X	2026-05-12 13:13:53.699874	2026-05-12 13:13:53.699874
\.


--
-- Data for Name: abonnement_prestataire; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.abonnement_prestataire (id, prestataire_id, type_abonnement, montant_mensuel, statut, date_debut, date_fin) FROM stdin;
5	11	basique	29.99	actif	2026-04-20 17:39:55.861607	2026-05-20 17:39:55.861607
7	13	basique	29.99	actif	2026-04-21 07:58:00.714832	2026-05-21 07:58:00.714832
11	17	basique	29.99	actif	2026-04-28 15:11:09.725223	2026-05-28 15:11:09.725223
12	21	basique	29.99	actif	2026-05-02 13:13:34.42537	2026-06-02 13:13:34.42537
13	20	premium	49.99	en_attente	2026-05-12 14:26:58.121401	\N
14	20	basique	29.99	en_attente	2026-05-12 14:26:58.136386	\N
15	20	basique	29.99	en_attente	2026-05-12 14:26:58.144144	\N
16	20	basique	29.99	en_attente	2026-05-12 14:26:58.172093	\N
17	20	basique	29.99	en_attente	2026-05-12 14:26:58.282775	\N
18	20	premium	49.99	en_attente	2026-05-12 14:26:58.282759	\N
19	20	basique	29.99	en_attente	2026-05-12 14:26:58.282759	\N
20	20	basique	29.99	en_attente	2026-05-12 14:26:58.326025	\N
21	20	basique	29.99	en_attente	2026-05-12 14:26:58.759755	\N
22	20	premium	49.99	actif	2026-05-12 14:27:19.329598	2026-06-12 14:27:19.329598
23	20	premium	49.99	actif	2026-05-12 14:28:05.82229	2026-06-12 14:28:05.82229
24	20	basique	29.99	actif	2026-05-12 14:29:26.698219	2026-06-12 14:29:26.698219
25	20	premium	49.99	actif	2026-05-12 14:30:07.961078	2026-06-12 14:30:07.961078
26	20	premium	49.99	en_attente	2026-05-12 14:36:05.382279	\N
27	23	pro	79.99	actif	2026-05-12 14:43:07.85499	2026-06-12 14:43:07.85499
\.


--
-- Data for Name: adherent; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.adherent (id, nom, prenom, email, mot_de_passe, telephone, date_naissance, adresse, ville, code_postal, date_inscription, premier_login, statut, onesignal_id, abonnement_actif, player_id) FROM stdin;
28	Delon	Christophe	cdelon@gmail.com	$2a$10$Rt5wHJ1RGW3aPZ0VbwJEUeQcxzvCuvbTWoYwPcgCXt1fKCjP6Ug5K	123456789	2026-05-01	1 rue de lyon	paris	75012	2026-05-10 12:26:29.817511	t	actif	\N	f	\N
22	Okkotsu	Yuta	yokkotsu@gmail.com	$2a$10$KipYqHjufbgXyo48027n7uc4wk2MI4.MJ7SIGorXn6lkK15queU.q	123456789	2026-03-30	242 Rue faubourg saint ouen	pariss	75012	2026-04-24 09:08:34.354659	t	actif	0aff1edd-6912-4c7a-a160-4ff9d096ada2	f	\N
25	Taylor	L	ltaylor@gmail.com	$2a$10$vbfxix7.5vBIiM7Dz06pfOU5aNj0o97WGFAqKbRAkmBpTRjQ3JVui	123456789	2026-04-28	242 Rue faubourg saint ouen	Paris	75001	2026-04-30 22:43:36.38444	t	actif	\N	f	\N
26	ko	st	stko@gmail.com	$2a$10$RvhUgQYFpaXVpvqisYPdWuMQGG4Lqf5k8C0aacmFPoOMT74nFzS6e	'(-è_ç	2026-04-29	1 rue de lyon	pariss	75001	2026-04-30 22:46:29.282385	t	actif	\N	f	\N
24	Satoru	Gojo	gsatoru@gmail.com	$2a$10$cl2WPqCn6uEn77fdm.5k3eafYLY7BXr3upnfXPVnLWZOxoTeMEqhu	123456789	2026-04-03	242 Rue faubourg saint ouen	pariss	94400	2026-04-30 14:18:14.28161	t	actif	0aff1edd-6912-4c7a-a160-4ff9d096ada2	f	ef9522cc-2654-4f17-845b-73b97987850e
23	Suguru	Geto	gsuguru@gmail.com	$2a$10$93N4r.vbckokEWC92/Ch/e1j.NaHO8G4g3J6LV67NCK.OTKqZCXNy	123456789	2026-04-01	1 rue de lyon	paris	75012	2026-04-27 20:08:55.295233	t	actif	0aff1edd-6912-4c7a-a160-4ff9d096ada2	f	\N
27	zab	zab	zab@gmail.com	$2a$10$ps88Lf0we1TlVK5DgkBcHO66YAkEmzuvKs0s2m8yYf0TvsMXe.jgm	123456789	2006-11-02	123456789	paris	75000	2026-05-05 09:32:34.362996	t	actif	\N	f	\N
29	zuma	zuma	zuma@gmail.com	$2a$10$Dd02FHjOkVYlu/numaCIAulKXvFcfmKcBm.Tam.2QUybtWyJRVvRS	123456789	2006-11-02	azertyu	AZERTY	1234	2026-05-12 16:02:26.005089	t	actif	\N	f	\N
20	test	Hydalo	hydalostore@gmail.com	$2a$10$4UpSlGx.BMJ/aTmFRWMR9.kFz5zHXtOyl9V7io5qbMnfKWuGb1fbC	0759200390	2006-11-02	paris	paris	90000	2026-04-20 15:30:32.266836	t	actif	\N	f	\N
\.


--
-- Data for Name: admin; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.admin (id, nom, prenom, email, mot_de_passe, role, date_creation) FROM stdin;
1	Doe	John	admin@silverhappy.com	$2a$10$mubSZeCFy1SSHlDFIAQTmu3C4Wp4kn6.DQ5CJ04yyesNchJwsY1Uu	admin	2026-03-31 09:44:52.634035
2	Admin	Test	test@silverhappy.com	$2a$10$4UpSlGx.BMJ/aTmFRWMR9.kFz5zHXtOyl9V7io5qbMnfKWuGb1fbC	admin	2026-04-20 14:27:42.909467
\.


--
-- Data for Name: article; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.article (id, nom, description, prix, stock) FROM stdin;
10	Stylo	\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n	1000.00	8
\.


--
-- Data for Name: categorie_services; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.categorie_services (id, nom) FROM stdin;
\.


--
-- Data for Name: commande; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.commande (id, id_adherent, date_commande, montant_total, statut, stripe_session_id) FROM stdin;
15	22	2026-04-28 14:57:40.865741	2000.00	payee	cs_test_a1I4w72mOQYRvver1JkFC3ztP89Ig0V9uDSaDXjbsxiFsozel2kqhqbjcs
\.


--
-- Data for Name: commande_article; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.commande_article (id, id_commande, id_article, nom_article, prix_unitaire, quantite) FROM stdin;
17	15	10	Stylo	1000.00	2
\.


--
-- Data for Name: configuration; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.configuration (cle, valeur, description, date_modification) FROM stdin;
taux_commission	0.1000	Taux de commission prélevé sur les prestations (0.01 = 1%)	2026-05-05 19:21:35.274489
\.


--
-- Data for Name: conseil; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.conseil (id, titre, description, date_publication) FROM stdin;
1	rekfer	retete	2026-03-31
2	Conseil 1	Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque eu tellus varius, pharetra nulla vitae, suscipit nulla. Cras et ultricies libero. Mauris auctor purus eu dui vestibulum feugiat. Fusce vitae aliquam libero, nec auctor enim. Proin sit amet congue sem. Proin accumsan congue elit nec viverra. Integer ac pharetra sapien, at sollicitudin eros. Nulla lorem erat, porttitor in ligula in, lobortis facilisis tortor. In tellus enim, consectetur sit amet velit ut, ultrices facilisis felis. Nam at nunc interdum odio mattis tincidunt sed vitae nisi. Ut vehicula volutpat ligula ut dignissim. Fusce ut fringilla ligula.	2026-04-05
\.


--
-- Data for Name: contrat; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.contrat (id, nom, date_signature, date_debut, date_fin, statut, montant, id_prestataire, id_adherent) FROM stdin;
1	Test	2000-04-13	2003-03-10	\N	actif	495.00	\N	\N
\.


--
-- Data for Name: conversation; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.conversation (id, id_adherent, sujet, statut, date_creation, date_derniere_message) FROM stdin;
\.


--
-- Data for Name: demande_document; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.demande_document (id, id_prestataire, type_document, description, statut, date_demande, id_admin) FROM stdin;
5	17	Assurance véhicule	Merci d'envoyer une attestation d'assurance véhicule en cours de validité pour l'activité de transport.	valide	2026-04-26 12:41:33.730869	2
3	17	Diplôme ou autorisation d'exercice	Merci d'envoyer un diplôme, certificat ou autorisation justifiant votre activité dans les soins médicaux.	valide	2026-04-26 12:40:59.731401	2
4	17	Permis de conduire	Merci d'envoyer une copie de votre permis de conduire en cours de validité pour l'activité de transport.	valide	2026-04-26 12:41:16.933695	2
8	20	Justificatif de domicile		recu	2026-04-28 14:46:45.029717	1
9	21	assurance	assurance ihi	valide	2026-05-01 18:29:24.629091	2
11	23	azefzf	erearzerz	valide	2026-05-12 14:40:44.808246	2
10	23	assurance	envoie moi ton asurance	valide	2026-05-12 14:40:28.896743	2
17	25	tzdrytfuyu	tdrytfygkhulj	recu	2026-05-12 16:08:20.92676	2
16	25	gchgvjbhkzd	gdfhgjhkjl	recu	2026-05-12 16:08:14.117962	2
15	25	assurance	ezretrytufyi	recu	2026-05-12 16:07:46.455239	2
18	25	auskn zda	ezfdze	en_attente	2026-05-12 16:12:16.445563	2
\.


--
-- Data for Name: devis; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.devis (id, numero_devis, reservation_id, prestataire_id, adherent_id, montant, description, statut, date_creation, validite_jours, pdf_url) FROM stdin;
1	DV-20260504175735	61	21	20	50.00	devis test test test	refuse	2026-05-04 15:57:35.42271	30	/uploads/pdf/devis/DV-20260504175735.pdf
2	DV-20260505121955	65	21	20	150.00	voici le nouveau devis pour cette prestation	accepte	2026-05-05 10:19:55.236395	30	/uploads/pdf/devis/DV-20260505121955.pdf
3	DV-20260505165423	70	21	20	250.00	voici le devis test coherence 22	accepte	2026-05-05 14:54:23.20891	30	\N
4	DV-20260505220144	71	21	20	27.00	test test test test test 	annule	2026-05-05 20:01:44.714598	30	\N
5	DV-20260505230821	72	21	20	18.00	test test 122334	annule	2026-05-05 21:08:21.28828	30	\N
6	DV-20260506094857	73	21	20	150.00	test test devis 24	accepte	2026-05-06 07:48:57.972154	30	/uploads/pdf/devis/DV-20260506094857.pdf
7	DV-20260512160537	74	21	24	150.00	test test test test	annule	2026-05-12 14:05:37.700472	30	\N
8	DV-20260512160921	75	21	24	20.00	ekjzhdedf zef	accepte	2026-05-12 14:09:21.536487	30	/uploads/pdf/devis/DV-20260512160921.pdf
9	DV-20260512164744	76	23	20	2000.00	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	accepte	2026-05-12 14:47:44.516216	30	\N
10	DV-20260512165215	77	23	20	20.00	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	accepte	2026-05-12 14:52:15.397758	30	\N
\.


--
-- Data for Name: document_prestataire; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.document_prestataire (id, id_demande_document, id_prestataire, nom_fichier, chemin_fichier, date_upload, statut_validation, commentaire_admin) FROM stdin;
1	5	17	logo_technobat_fond_transparent_bleu_conserve.png	uploads/documents/17_1777207390_logo_technobat_fond_transparent_bleu_conserve.png	2026-04-26 12:43:10.607614	valide	
2	4	17	logo_technobat_fond_transparent_bleu_conserve.png	uploads/documents/17_1777210599_logo_technobat_fond_transparent_bleu_conserve.png	2026-04-26 13:36:39.554923	refuse	refus tout simple
4	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.501184	en_attente	\N
3	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.501185	en_attente	\N
5	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.632389	en_attente	\N
6	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.636902	en_attente	\N
7	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.636873	en_attente	\N
9	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.636894	en_attente	\N
8	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.636891	en_attente	\N
10	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.649505	en_attente	\N
11	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.72116	en_attente	\N
12	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.740677	en_attente	\N
13	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.740678	en_attente	\N
14	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.744434	en_attente	\N
15	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.744701	en_attente	\N
16	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.839181	en_attente	\N
18	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.842404	en_attente	\N
17	4	17	victor.png	uploads/documents/17_1777213377_victor.png	2026-04-26 14:22:57.842418	refuse	pas claire
20	3	17	victor.png	uploads/documents/17_1777213443_victor.png	2026-04-26 14:24:03.670766	valide	
19	4	17	victor.png	uploads/documents/17_1777213427_victor.png	2026-04-26 14:23:47.966504	valide	
21	8	20	Consignes_modélisation.pdf	uploads\\documents\\20_1777387643_Consignes_modélisation.pdf	2026-04-28 14:47:23.892358	refuse	
22	9	21	19519658-icone-de-calendrier-pour-votre-site-web-mobile-presentation-et-conception-de-logo-gratuit-vectoriel.jpg	uploads/documents/21_1777660191_19519658-icone-de-calendrier-pour-votre-site-web-mobile-presentation-et-conception-de-logo-gratuit-vectoriel.jpg	2026-05-01 18:29:51.394587	valide	
24	11	23	Attendus partiel (simplifié).pdf	uploads\\documents\\23_1778596861_Attendus partiel (simplifié).pdf	2026-05-12 14:41:01.790957	valide	
23	10	23	TRANCHO_Informatique_ESGI_2_IA_slides_24_LLM (3).pdf	uploads\\documents\\23_1778596848_TRANCHO_Informatique_ESGI_2_IA_slides_24_LLM (3).pdf	2026-05-12 14:40:48.548425	valide	
25	17	25	1a545ace-86a0-4967-9f91-68434245432b.JPG	uploads/documents/25_1778602297_1a545ace-86a0-4967-9f91-68434245432b.JPG	2026-05-12 16:11:37.697033	en_attente	\N
26	16	25	1a545ace-86a0-4967-9f91-68434245432b.JPG	uploads/documents/25_1778602305_1a545ace-86a0-4967-9f91-68434245432b.JPG	2026-05-12 16:11:45.719512	en_attente	\N
27	15	25	1a545ace-86a0-4967-9f91-68434245432b.JPG	uploads/documents/25_1778602315_1a545ace-86a0-4967-9f91-68434245432b.JPG	2026-05-12 16:11:55.084141	en_attente	\N
\.


--
-- Data for Name: evaluation; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.evaluation (id, intervention_id, note, commentaire, date_evaluation) FROM stdin;
\.


--
-- Data for Name: evenement; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.evenement (id, titre, description, date_debut, date_fin, prix, nb_places, type_evenement) FROM stdin;
24	Concert	Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut at dolor dapibus, lobortis dui vel, congue mauris. Praesent vitae convallis nulla, in vehicula tellus. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Sed vitae sagittis mauris. Aliquam id purus lacus. Integer elementum rutrum ultricies. Nunc ultricies non erat a pretium. Donec maximus purus nec iaculis tincidunt. Duis euismod mauris in ipsum commodo egestas.	2026-05-07 00:30:00	2026-05-08 00:30:00	18.00	30	
25	concert de kpop	check	2026-05-11 17:58:00	2026-05-30 17:58:00	9.00	20	
\.


--
-- Data for Name: facture_abonnement_adherent; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.facture_abonnement_adherent (id, adherent_id, abonnement_id, numero_facture, type_abonnement, montant, date_facture, statut, stripe_payment_intent_id, created_at, pdf_url) FROM stdin;
1	20	1	FAB-20260508-00001	mensuel_normal	4.00	2026-05-08	paye	\N	2026-05-08 14:09:07.852811	/uploads/pdf/factures-abonnements-adherent/FAB-20260508-00001.pdf
2	20	2	FAB-20260509-00002	mensuel_normal	4.00	2026-05-09	paye	\N	2026-05-09 20:14:28.177978	\N
3	24	4	FAB-20260512-00004	mensuel_normal	4.00	2026-05-12	paye	\N	2026-05-12 13:14:08.581023	\N
\.


--
-- Data for Name: facture_abonnement_prestataire; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.facture_abonnement_prestataire (id, numero_facture, prestataire_id, abonnement_id, type_abonnement, montant, date_facture, statut, session_stripe_id, pdf_url) FROM stdin;
1	FAB-20260502-00012	21	12	basique	29.99	2026-05-02 13:13:34.512708	paye	\N	/uploads/pdf/factures-abonnements/FAB-20260502-00012.pdf
2	FAB-20260512-00022	20	22	premium	49.99	2026-05-12 14:27:19.405225	paye	\N	\N
3	FAB-20260512-00023	20	23	premium	49.99	2026-05-12 14:28:05.858718	paye	\N	\N
4	FAB-20260512-00024	20	24	basique	29.99	2026-05-12 14:29:26.76282	paye	\N	\N
5	FAB-20260512-00025	20	25	premium	49.99	2026-05-12 14:30:08.001697	paye	\N	\N
6	FAB-20260512-00027	23	27	pro	79.99	2026-05-12 14:43:07.968823	paye	\N	\N
\.


--
-- Data for Name: facture_client; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.facture_client (id, numero_facture, date_facture, montant, statut, id_reservation, id_adherent, id_intervention, mode_paiement, pdf_url) FROM stdin;
1	FC-2-1777993132	2026-05-05 14:58:52.949509	250.00	paye	70	20	2	especes	/uploads/pdf/factures-client/FC-2-1777993132.pdf
2	FC-5-1778053845	2026-05-06 07:50:45.070306	150.00	paye	73	20	5	cheque	\N
3	FC-7-1778595212	2026-05-12 14:13:32.501277	20.00	impaye	75	24	7	carte	\N
4	FC-8-1778597348	2026-05-12 14:49:08.267314	2000.00	impaye	76	20	8	especes	\N
5	FC-9-1778598134	2026-05-12 15:02:14.785103	20.00	impaye	77	20	9	especes	\N
\.


--
-- Data for Name: facture_fournisseur; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.facture_fournisseur (id, numero_facture, date_facture, montant, commission, montant_final, statut, id_reservation, id_prestataire, id_intervention, mode_paiement, pdf_url) FROM stdin;
1	FF-2-1777993132	2026-05-05 14:58:53.028866	250.00	2.50	247.50	paye	70	21	2	especes	/uploads/pdf/factures-fournisseur/FF-2-1777993132.pdf
2	FF-5-1778053845	2026-05-06 07:50:45.093278	150.00	15.00	135.00	paye	73	21	5	cheque	/uploads/pdf/factures-fournisseur/FF-5-1778053845.pdf
3	FF-7-1778595212	2026-05-12 14:13:32.550265	20.00	2.00	18.00	impaye	75	21	7	carte	\N
4	FF-8-1778597348	2026-05-12 14:49:08.286859	2000.00	200.00	1800.00	impaye	76	23	8	especes	\N
5	FF-9-1778598134	2026-05-12 15:02:14.808156	20.00	2.00	18.00	impaye	77	23	9	especes	/uploads/pdf/factures-fournisseur/FF-9-1778598134.pdf
\.


--
-- Data for Name: facture_prestataire; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.facture_prestataire (id, prestataire_id, mois, annee, montant_brut, commission_sh, montant_net, nb_interventions, date_generation, pdf_url) FROM stdin;
\.


--
-- Data for Name: inscription_evenement; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.inscription_evenement (id, id_adherent, id_evenement, date_inscription, statut) FROM stdin;
7	22	24	2026-04-30 22:30:49.623182	inscrit
8	24	24	2026-04-30 22:33:27.709392	inscrit
10	20	24	2026-05-06 07:53:30.662469	inscrit
\.


--
-- Data for Name: intervention; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.intervention (id, reservation_id, prestataire_id, adherent_id, date_intervention, statut, note_senior, commentaire_senior, mode_paiement, commentaire_masque) FROM stdin;
1	65	21	20	2026-05-05 17:00:00	annulee	0	\N	\N	f
2	70	21	20	2026-05-06 08:00:00	realisee	0	\N	especes	f
3	71	21	20	2026-05-06 10:00:00	annulee	0	\N	\N	f
4	72	21	20	2026-05-06 13:30:00	annulee	0	\N	\N	f
5	73	21	20	2026-05-06 10:00:00	realisee	5		cheque	f
6	74	21	24	2026-05-13 17:00:00	annulee	0	\N	\N	f
7	75	21	24	2026-05-13 17:30:00	realisee	0	\N	carte	f
8	76	23	20	2026-05-13 09:00:00	realisee	0	\N	especes	f
9	77	23	20	2026-05-12 17:00:00	realisee	0	\N	especes	f
\.


--
-- Data for Name: message; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.message (id, id_conversation, expediteur, contenu, date_envoi, lu) FROM stdin;
\.


--
-- Data for Name: password_reset_token; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.password_reset_token (id, user_id, role, token, expiration, used, created_at) FROM stdin;
1	20	adherent	bf759b0225dea783d84dee4b7526af5424c6eba277466453b902466786e1ced1	2026-05-11 20:20:53.387464	f	2026-05-11 17:50:53.467089
2	20	adherent	3f3e5e94e6473da0ee942ff0201b1a9b8031dd0e0113ac325c862b4ab7afb91c	2026-05-11 20:20:55.300099	f	2026-05-11 17:50:55.376942
3	20	adherent	8be532de9b3dd655e41ba276ed24819138b1e199a274733b4f083dfc35b28f00	2026-05-11 20:21:45.130658	f	2026-05-11 17:51:45.291548
4	20	adherent	307c63f946d928f93fe125ab8211543aab37c138f28154c6948eb8af98d10794	2026-05-11 20:22:01.423988	f	2026-05-11 17:52:01.490216
5	20	adherent	cea45882daf7f23356fc874fe220d1c9afdacf924a2617b10561f7fb6c1b9505	2026-05-11 20:54:13.940188	f	2026-05-11 18:24:14.076142
6	20	adherent	ccae0ce41a7441e5285a54032db0a8646a11f46e9f15fababe33550a34697d89	2026-05-11 20:54:14.927606	f	2026-05-11 18:24:15.073847
\.


--
-- Data for Name: prestataire; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.prestataire (id, nom, prenom, email, mot_de_passe, telephone, siret, type_service, date_inscription, statut_profil, entreprise, adresse, ville, code_postal, description, statut, abonnement_actif) FROM stdin;
17	zabouza	zabouza	zabouza@gmail.com	$2a$10$QRKXZQaOV.d.GrWcp7gA8eWrAR5dckmfFxj9yHoI4kJDVGBMSWJOO	123456789	123I	soins,jardinage,transport	2026-04-26 12:39:19.737028	valide	zabouza	zabouza	zabouza	1234		actif	t
21	ihi	ihi	ihi@gmail.com	$2a$10$wFeQAWAwVnB26VP7W896h.y5E/8hvgcLBTWvnPzWV/xObP4MRULfS	123456789	123456789	transport,autre	2026-05-01 18:22:54.139369	valide	ihi	AAZERTYUI	AZERTY	1234		actif	t
22	Sananes	Frederic	fsananes@gmail.com	$2a$10$vayV/Y9mAQ7Lv1R4IVHvEe2ywaIScoXj87B12nag6Zi8Se5Zox1Ki	123456789	\N	\N	2026-05-10 12:32:58.470545	valide	\N				\N	actif	f
20	Yagami	Light	lyagami@gmail.com	$2a$10$BVK0U4iKyudbG6JWnYxR4O8Z/R9D7b41q9UszeORa6YQzqzTvk9fu	1234567890	\N	\N	2026-04-28 14:46:28.594402	valide	\N				\N	actif	t
23	Nakano	Miku	mnakano@gmail.com	$2a$10$CjNDjBfqDmhWmeovNE0IQufMPfj/FG68lJ.u.32PmX/gWoCEACkOi	123456789	1234567890	bricolage,jardinage	2026-05-12 14:37:43.338222	valide	ESGI	242 Rue faubourg saint ouen	paris	75012	ajihfua	actif	t
25	Okkotsu	Yuta	yokkotsu@gmail.com	$2a$10$112C3.OCkFLpqa08EUlA1.4T6kgVHd6lFXaZtdytMRIUraGiYguCy	123456789	1234567890	aide-domicile,soins	2026-05-12 16:07:05.123527	en_attente	ESGI	242 Rue faubourg saint ouen	paris	75012	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	actif	f
11	gueye	mohamed	momsdino2006@gmail.com	$2a$10$4UpSlGx.BMJ/aTmFRWMR9.kFz5zHXtOyl9V7io5qbMnfKWuGb1fbC	782957169	123I	bricolage	2026-04-19 22:28:05.282614	valide	Hydalo	13 ROUTE NATIONALE 191	Paris	78126		actif	t
26	Uesugi	Futaro	fuesugi@gmail.com	$2a$10$Boe3Jn13/7yIAukGVsxP5.YVCg3j71/vCklTvzGHaAwiAV.RJ6eG.	123456789	5784814197	jardinage	2026-05-12 16:09:25.459714	en_attente	ESGI	242 Rue faubourg saint ouen	paris	75012	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	actif	f
27	Hello	shit	hello@gmail.com	$2a$10$LUPwYH0wu5drzua1YhvDf.BmDT/kTBKBQKR8FmL2AEMo36tqE8rpG	123456789	73210	aide-domicile	2026-05-12 16:11:30.723632	en_attente	ESGI	242 Rue faubourg saint ouen	paris	75012	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	actif	f
28	ca	ca	ca@gmail.com	$2a$10$zYQVL2HlY6NOdE5LCgyJVOWgeyr6CfOsOwNQXTSiGmkbF1h0F5JI2	123456789	2187361	aide-domicile	2026-05-12 16:12:31.312061	en_attente	ESGI	242 Rue faubourg saint ouen	paris	75012	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	actif	f
13	zekrzr	zerknz	hydalostore@gmail.com	$2a$10$44xuRCgtowPTT1yjAUVv6.y9u9q9lbG6L0yDB7aqLcQ.eyniG5FSC	803837748	238783	aide-domicile	2026-04-21 07:55:02.918316	valide	ffjkzj	ezlzjreré	paris	90000		actif	t
\.


--
-- Data for Name: prestation; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.prestation (id, nom, tarif, duree, description, categorie, id_prestataire, lieu, date_creation, type_prestation) FROM stdin;
33	mzzze	10.00	10	dsjkhc	bricolage	13	paris_13	2026-04-21 08:23:01.03472	\N
37	ihiii	60.00	60	gfchvjbhkjnkhcyyfhgjvehkbj;zdkjczedkvhcjlbz:kclkvdzhcljb:zdcvkkzdvbczczedck jdzklcbz	bricolage	21	creteil	2026-05-03 14:34:35.278054	duree_fixe
38	yoooo	10.00	120	lezkbf izhczcbozihczczc	transport	21	domicile	2026-05-04 08:56:37.801745	duree_fixe
39	yoooo	200.00	90	zfzefefz	soins	21	paris_11	2026-05-12 14:26:00.974897	duree_fixe
40	Cours de réseaux	60.00	60	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	aide-domicile	23	domicile	2026-05-12 14:44:52.614701	duree_fixe
41	Cours de python	60.00	1	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	coiffure	23	domicile	2026-05-12 14:50:28.632877	duree_fixe
42	Cours de français	60.00	1	sum dolor sit amet, consectetur adipiscing elit. Maecenas rhoncus ultrices ante at ullamcorper. Nam eu nisl fermentum, luctus risus sed, viverra mauris. Nam quis vehicula ex. Etiam vel erat nulla. Nulla odio libero, congue quis ipsum dapibus, vehicula fermentum enim. Nam ut pulvinar diam. Integer auctor est mauris, hendrerit volutpat libero eleifend nec. Proin vel faucibus risus, et porttitor mauris.	coiffure	23	domicile	2026-05-12 15:08:06.043691	duree_fixe
\.


--
-- Data for Name: reservation; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.reservation (id, date_reservation, date_prevu, statut, id_adherent, id_prestation, id_prestataire, date_proposee) FROM stdin;
59	2026-04-27 21:58:48.845	2026-04-28 10:00:00	en_attente	22	33	13	\N
60	2026-05-04 10:09:24.595	2026-05-04 11:00:00	refuse	20	37	21	\N
61	2026-05-04 10:58:00.247	2026-05-04 17:00:00	refuse	20	38	21	\N
62	2026-05-05 11:29:30.112	2026-05-05 14:00:00	en_attente	20	38	21	\N
63	2026-05-05 11:36:27.326	2026-05-05 14:30:00	annule	27	38	21	\N
64	2026-05-05 12:11:04.662	2026-05-05 17:30:00	annule	20	38	21	\N
66	2026-05-05 15:18:12.735	2026-05-06 08:00:00	annule	20	37	21	\N
67	2026-05-05 15:22:39.463	2026-05-06 08:00:00	annule	20	38	21	\N
65	2026-05-05 12:13:15.425	2026-05-05 17:00:00	annule	20	38	21	\N
69	2026-05-05 15:33:08.821	2026-05-06 08:00:00	annule	20	37	21	\N
68	2026-05-05 15:25:56.132	2026-05-05 17:00:00	annule	20	38	21	\N
70	2026-05-05 16:53:18.501	2026-05-06 08:00:00	confirme	20	37	21	\N
71	2026-05-05 21:59:26.095	2026-05-06 10:00:00	annule	20	38	21	\N
72	2026-05-05 23:07:59.988	2026-05-06 13:30:00	annule	20	37	21	\N
73	2026-05-06 09:48:34.772	2026-05-06 10:00:00	confirme	20	38	21	\N
74	2026-05-12 15:19:33.475	2026-05-13 17:00:00	annule	24	38	21	\N
75	2026-05-12 16:09:11.967	2026-05-13 17:30:00	confirme	24	37	21	\N
76	2026-05-12 16:47:17.373	2026-05-13 09:00:00	confirme	20	40	23	\N
77	2026-05-12 16:51:21.784	2026-05-12 17:00:00	confirme	20	41	23	\N
\.


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: silverhappy
--

COPY public.services (id, nom, tarif, duree) FROM stdin;
1	Moi	39.00	13
\.


--
-- Name: abonnement_adherent_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.abonnement_adherent_id_seq', 4, true);


--
-- Name: abonnement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.abonnement_id_seq', 1, false);


--
-- Name: abonnement_prestataire_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.abonnement_prestataire_id_seq', 27, true);


--
-- Name: adherent_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.adherent_id_seq', 29, true);


--
-- Name: admin_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.admin_id_seq', 2, true);


--
-- Name: article_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.article_id_seq', 10, true);


--
-- Name: categorie_services_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.categorie_services_id_seq', 1, false);


--
-- Name: commande_article_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.commande_article_id_seq', 17, true);


--
-- Name: commande_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.commande_id_seq', 15, true);


--
-- Name: conseil_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.conseil_id_seq', 2, true);


--
-- Name: contrat_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.contrat_id_seq', 1, true);


--
-- Name: conversation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.conversation_id_seq', 1, false);


--
-- Name: demande_document_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.demande_document_id_seq', 18, true);


--
-- Name: devis_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.devis_id_seq', 10, true);


--
-- Name: document_prestataire_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.document_prestataire_id_seq', 27, true);


--
-- Name: evaluation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.evaluation_id_seq', 1, false);


--
-- Name: evenement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.evenement_id_seq', 25, true);


--
-- Name: facture_abonnement_adherent_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.facture_abonnement_adherent_id_seq', 3, true);


--
-- Name: facture_abonnement_prestataire_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.facture_abonnement_prestataire_id_seq', 6, true);


--
-- Name: facture_client_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.facture_client_id_seq', 5, true);


--
-- Name: facture_fournisseur_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.facture_fournisseur_id_seq', 5, true);


--
-- Name: facture_prestataire_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.facture_prestataire_id_seq', 1, false);


--
-- Name: inscription_evenement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.inscription_evenement_id_seq', 10, true);


--
-- Name: intervention_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.intervention_id_seq', 9, true);


--
-- Name: message_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.message_id_seq', 1, false);


--
-- Name: password_reset_token_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.password_reset_token_id_seq', 6, true);


--
-- Name: prestataire_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.prestataire_id_seq', 28, true);


--
-- Name: prestation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.prestation_id_seq', 42, true);


--
-- Name: reservation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.reservation_id_seq', 77, true);


--
-- Name: services_id_seq; Type: SEQUENCE SET; Schema: public; Owner: silverhappy
--

SELECT pg_catalog.setval('public.services_id_seq', 1, true);


--
-- Name: abonnement_adherent abonnement_adherent_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_adherent
    ADD CONSTRAINT abonnement_adherent_pkey PRIMARY KEY (id);


--
-- Name: abonnement abonnement_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement
    ADD CONSTRAINT abonnement_pkey PRIMARY KEY (id);


--
-- Name: abonnement_prestataire abonnement_prestataire_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_prestataire
    ADD CONSTRAINT abonnement_prestataire_pkey PRIMARY KEY (id);


--
-- Name: adherent adherent_email_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.adherent
    ADD CONSTRAINT adherent_email_key UNIQUE (email);


--
-- Name: adherent adherent_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.adherent
    ADD CONSTRAINT adherent_pkey PRIMARY KEY (id);


--
-- Name: admin admin_email_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.admin
    ADD CONSTRAINT admin_email_key UNIQUE (email);


--
-- Name: admin admin_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.admin
    ADD CONSTRAINT admin_pkey PRIMARY KEY (id);


--
-- Name: article article_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.article
    ADD CONSTRAINT article_pkey PRIMARY KEY (id);


--
-- Name: categorie_services categorie_services_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.categorie_services
    ADD CONSTRAINT categorie_services_pkey PRIMARY KEY (id);


--
-- Name: commande_article commande_article_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande_article
    ADD CONSTRAINT commande_article_pkey PRIMARY KEY (id);


--
-- Name: commande commande_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande
    ADD CONSTRAINT commande_pkey PRIMARY KEY (id);


--
-- Name: configuration configuration_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.configuration
    ADD CONSTRAINT configuration_pkey PRIMARY KEY (cle);


--
-- Name: conseil conseil_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.conseil
    ADD CONSTRAINT conseil_pkey PRIMARY KEY (id);


--
-- Name: contrat contrat_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.contrat
    ADD CONSTRAINT contrat_pkey PRIMARY KEY (id);


--
-- Name: conversation conversation_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.conversation
    ADD CONSTRAINT conversation_pkey PRIMARY KEY (id);


--
-- Name: demande_document demande_document_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.demande_document
    ADD CONSTRAINT demande_document_pkey PRIMARY KEY (id);


--
-- Name: devis devis_numero_devis_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis
    ADD CONSTRAINT devis_numero_devis_key UNIQUE (numero_devis);


--
-- Name: devis devis_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis
    ADD CONSTRAINT devis_pkey PRIMARY KEY (id);


--
-- Name: document_prestataire document_prestataire_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.document_prestataire
    ADD CONSTRAINT document_prestataire_pkey PRIMARY KEY (id);


--
-- Name: evaluation evaluation_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.evaluation
    ADD CONSTRAINT evaluation_pkey PRIMARY KEY (id);


--
-- Name: evenement evenement_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.evenement
    ADD CONSTRAINT evenement_pkey PRIMARY KEY (id);


--
-- Name: facture_abonnement_adherent facture_abonnement_adherent_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_adherent
    ADD CONSTRAINT facture_abonnement_adherent_pkey PRIMARY KEY (id);


--
-- Name: facture_abonnement_prestataire facture_abonnement_prestataire_numero_facture_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_prestataire
    ADD CONSTRAINT facture_abonnement_prestataire_numero_facture_key UNIQUE (numero_facture);


--
-- Name: facture_abonnement_prestataire facture_abonnement_prestataire_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_prestataire
    ADD CONSTRAINT facture_abonnement_prestataire_pkey PRIMARY KEY (id);


--
-- Name: facture_client facture_client_numero_facture_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client
    ADD CONSTRAINT facture_client_numero_facture_key UNIQUE (numero_facture);


--
-- Name: facture_client facture_client_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client
    ADD CONSTRAINT facture_client_pkey PRIMARY KEY (id);


--
-- Name: facture_fournisseur facture_fournisseur_numero_facture_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur
    ADD CONSTRAINT facture_fournisseur_numero_facture_key UNIQUE (numero_facture);


--
-- Name: facture_fournisseur facture_fournisseur_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur
    ADD CONSTRAINT facture_fournisseur_pkey PRIMARY KEY (id);


--
-- Name: facture_prestataire facture_prestataire_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_prestataire
    ADD CONSTRAINT facture_prestataire_pkey PRIMARY KEY (id);


--
-- Name: facture_prestataire facture_prestataire_unique_mois; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_prestataire
    ADD CONSTRAINT facture_prestataire_unique_mois UNIQUE (prestataire_id, mois, annee);


--
-- Name: inscription_evenement inscription_evenement_id_adherent_id_evenement_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.inscription_evenement
    ADD CONSTRAINT inscription_evenement_id_adherent_id_evenement_key UNIQUE (id_adherent, id_evenement);


--
-- Name: inscription_evenement inscription_evenement_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.inscription_evenement
    ADD CONSTRAINT inscription_evenement_pkey PRIMARY KEY (id);


--
-- Name: intervention intervention_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.intervention
    ADD CONSTRAINT intervention_pkey PRIMARY KEY (id);


--
-- Name: message message_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.message
    ADD CONSTRAINT message_pkey PRIMARY KEY (id);


--
-- Name: password_reset_token password_reset_token_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.password_reset_token
    ADD CONSTRAINT password_reset_token_pkey PRIMARY KEY (id);


--
-- Name: password_reset_token password_reset_token_token_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.password_reset_token
    ADD CONSTRAINT password_reset_token_token_key UNIQUE (token);


--
-- Name: prestataire prestataire_email_key; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestataire
    ADD CONSTRAINT prestataire_email_key UNIQUE (email);


--
-- Name: prestataire prestataire_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestataire
    ADD CONSTRAINT prestataire_pkey PRIMARY KEY (id);


--
-- Name: prestation prestation_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestation
    ADD CONSTRAINT prestation_pkey PRIMARY KEY (id);


--
-- Name: reservation reservation_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.reservation
    ADD CONSTRAINT reservation_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: idx_password_reset_expiration; Type: INDEX; Schema: public; Owner: silverhappy
--

CREATE INDEX idx_password_reset_expiration ON public.password_reset_token USING btree (expiration);


--
-- Name: idx_password_reset_token; Type: INDEX; Schema: public; Owner: silverhappy
--

CREATE INDEX idx_password_reset_token ON public.password_reset_token USING btree (token);


--
-- Name: abonnement_adherent abonnement_adherent_adherent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_adherent
    ADD CONSTRAINT abonnement_adherent_adherent_id_fkey FOREIGN KEY (adherent_id) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: abonnement_prestataire abonnement_prestataire_prestataire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.abonnement_prestataire
    ADD CONSTRAINT abonnement_prestataire_prestataire_id_fkey FOREIGN KEY (prestataire_id) REFERENCES public.prestataire(id);


--
-- Name: commande_article commande_article_id_article_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande_article
    ADD CONSTRAINT commande_article_id_article_fkey FOREIGN KEY (id_article) REFERENCES public.article(id) ON DELETE SET NULL;


--
-- Name: commande_article commande_article_id_commande_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande_article
    ADD CONSTRAINT commande_article_id_commande_fkey FOREIGN KEY (id_commande) REFERENCES public.commande(id) ON DELETE CASCADE;


--
-- Name: commande commande_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.commande
    ADD CONSTRAINT commande_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: contrat contrat_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.contrat
    ADD CONSTRAINT contrat_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE SET NULL;


--
-- Name: contrat contrat_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.contrat
    ADD CONSTRAINT contrat_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE SET NULL;


--
-- Name: conversation conversation_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.conversation
    ADD CONSTRAINT conversation_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: demande_document demande_document_id_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.demande_document
    ADD CONSTRAINT demande_document_id_admin_fkey FOREIGN KEY (id_admin) REFERENCES public.admin(id) ON DELETE SET NULL;


--
-- Name: demande_document demande_document_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.demande_document
    ADD CONSTRAINT demande_document_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: devis devis_adherent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis
    ADD CONSTRAINT devis_adherent_id_fkey FOREIGN KEY (adherent_id) REFERENCES public.adherent(id) ON DELETE SET NULL;


--
-- Name: devis devis_prestataire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis
    ADD CONSTRAINT devis_prestataire_id_fkey FOREIGN KEY (prestataire_id) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: devis devis_reservation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.devis
    ADD CONSTRAINT devis_reservation_id_fkey FOREIGN KEY (reservation_id) REFERENCES public.reservation(id) ON DELETE CASCADE;


--
-- Name: document_prestataire document_prestataire_id_demande_document_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.document_prestataire
    ADD CONSTRAINT document_prestataire_id_demande_document_fkey FOREIGN KEY (id_demande_document) REFERENCES public.demande_document(id) ON DELETE CASCADE;


--
-- Name: document_prestataire document_prestataire_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.document_prestataire
    ADD CONSTRAINT document_prestataire_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: evaluation evaluation_intervention_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.evaluation
    ADD CONSTRAINT evaluation_intervention_id_fkey FOREIGN KEY (intervention_id) REFERENCES public.intervention(id) ON DELETE CASCADE;


--
-- Name: facture_abonnement_adherent facture_abonnement_adherent_abonnement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_adherent
    ADD CONSTRAINT facture_abonnement_adherent_abonnement_id_fkey FOREIGN KEY (abonnement_id) REFERENCES public.abonnement_adherent(id) ON DELETE CASCADE;


--
-- Name: facture_abonnement_adherent facture_abonnement_adherent_adherent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_adherent
    ADD CONSTRAINT facture_abonnement_adherent_adherent_id_fkey FOREIGN KEY (adherent_id) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: facture_abonnement_prestataire facture_abonnement_prestataire_abonnement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_prestataire
    ADD CONSTRAINT facture_abonnement_prestataire_abonnement_id_fkey FOREIGN KEY (abonnement_id) REFERENCES public.abonnement_prestataire(id) ON DELETE CASCADE;


--
-- Name: facture_abonnement_prestataire facture_abonnement_prestataire_prestataire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_abonnement_prestataire
    ADD CONSTRAINT facture_abonnement_prestataire_prestataire_id_fkey FOREIGN KEY (prestataire_id) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: facture_client facture_client_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client
    ADD CONSTRAINT facture_client_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: facture_client facture_client_id_intervention_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client
    ADD CONSTRAINT facture_client_id_intervention_fkey FOREIGN KEY (id_intervention) REFERENCES public.intervention(id) ON DELETE SET NULL;


--
-- Name: facture_client facture_client_id_reservation_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_client
    ADD CONSTRAINT facture_client_id_reservation_fkey FOREIGN KEY (id_reservation) REFERENCES public.reservation(id) ON DELETE SET NULL;


--
-- Name: facture_fournisseur facture_fournisseur_id_intervention_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur
    ADD CONSTRAINT facture_fournisseur_id_intervention_fkey FOREIGN KEY (id_intervention) REFERENCES public.intervention(id) ON DELETE SET NULL;


--
-- Name: facture_fournisseur facture_fournisseur_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur
    ADD CONSTRAINT facture_fournisseur_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: facture_fournisseur facture_fournisseur_id_reservation_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_fournisseur
    ADD CONSTRAINT facture_fournisseur_id_reservation_fkey FOREIGN KEY (id_reservation) REFERENCES public.reservation(id) ON DELETE SET NULL;


--
-- Name: facture_prestataire facture_prestataire_prestataire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.facture_prestataire
    ADD CONSTRAINT facture_prestataire_prestataire_id_fkey FOREIGN KEY (prestataire_id) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: inscription_evenement inscription_evenement_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.inscription_evenement
    ADD CONSTRAINT inscription_evenement_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: inscription_evenement inscription_evenement_id_evenement_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.inscription_evenement
    ADD CONSTRAINT inscription_evenement_id_evenement_fkey FOREIGN KEY (id_evenement) REFERENCES public.evenement(id) ON DELETE CASCADE;


--
-- Name: intervention intervention_adherent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.intervention
    ADD CONSTRAINT intervention_adherent_id_fkey FOREIGN KEY (adherent_id) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: intervention intervention_prestataire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.intervention
    ADD CONSTRAINT intervention_prestataire_id_fkey FOREIGN KEY (prestataire_id) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: intervention intervention_reservation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.intervention
    ADD CONSTRAINT intervention_reservation_id_fkey FOREIGN KEY (reservation_id) REFERENCES public.reservation(id) ON DELETE CASCADE;


--
-- Name: message message_id_conversation_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.message
    ADD CONSTRAINT message_id_conversation_fkey FOREIGN KEY (id_conversation) REFERENCES public.conversation(id) ON DELETE CASCADE;


--
-- Name: prestation prestation_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.prestation
    ADD CONSTRAINT prestation_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE CASCADE;


--
-- Name: reservation reservation_id_adherent_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.reservation
    ADD CONSTRAINT reservation_id_adherent_fkey FOREIGN KEY (id_adherent) REFERENCES public.adherent(id) ON DELETE CASCADE;


--
-- Name: reservation reservation_id_prestataire_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.reservation
    ADD CONSTRAINT reservation_id_prestataire_fkey FOREIGN KEY (id_prestataire) REFERENCES public.prestataire(id) ON DELETE SET NULL;


--
-- Name: reservation reservation_id_prestation_fkey; Type: FK CONSTRAINT; Schema: public; Owner: silverhappy
--

ALTER TABLE ONLY public.reservation
    ADD CONSTRAINT reservation_id_prestation_fkey FOREIGN KEY (id_prestation) REFERENCES public.prestation(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO silverhappy;


--
-- PostgreSQL database dump complete
--

\unrestrict jXaNuRnIB6fI322UrQpkeeodjlasuQ5hokdVtG65hTNZszEIuLY4SwDjYg0e2pA

