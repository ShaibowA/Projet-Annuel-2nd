--
-- PostgreSQL database dump
--

\restrict HuxTtmtpMT1ByoCMi3gOABLTzzhr5q0iztjT8bdaLxt7QqA4QpBSeycCkyYpaHn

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

\unrestrict HuxTtmtpMT1ByoCMi3gOABLTzzhr5q0iztjT8bdaLxt7QqA4QpBSeycCkyYpaHn

