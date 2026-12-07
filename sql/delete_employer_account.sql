-- ============================================================================
-- Migracija: delete_employer_account.sql
-- Trajni izbris računa delodajalca (Employer Dashboard) BREZ brisanja
-- uporabnikovega računa v mobilni aplikaciji (auth.users, user_profiles,
-- osebnih financ in osebnih delovnih ur).
-- Zaženite v Supabase SQL Editorju.
-- ============================================================================

DROP FUNCTION IF EXISTS public.delete_employer_account();

CREATE OR REPLACE FUNCTION public.delete_employer_account()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_user_id UUID;
    v_workplace_ids UUID[];
    v_open_shift_ids UUID[];
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Uporabnik ni prijavljen.';
    END IF;

    -- Zberi ID-je vseh sektorjev (workplaces) in odprtih izmen tega delodajalca
    SELECT ARRAY_AGG(id) INTO v_workplace_ids
    FROM public.workplaces
    WHERE employer_id = v_user_id;

    BEGIN
        SELECT ARRAY_AGG(id) INTO v_open_shift_ids
        FROM public.open_shifts
        WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN
        v_open_shift_ids := NULL;
    END;

    -- 1. Odprte izmene, prijave in zavrnitve
    IF v_open_shift_ids IS NOT NULL AND array_length(v_open_shift_ids, 1) > 0 THEN
        BEGIN
            DELETE FROM public.open_shift_declines WHERE open_shift_id = ANY(v_open_shift_ids);
        EXCEPTION WHEN undefined_table THEN NULL;
        END;

        BEGIN
            DELETE FROM public.open_shift_signups WHERE open_shift_id = ANY(v_open_shift_ids);
        EXCEPTION WHEN undefined_table THEN NULL;
        END;
    END IF;

    BEGIN
        DELETE FROM public.open_shifts WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    -- 2. Naloge, urniki, predloge izmen, odsotnosti, koledarski viri
    BEGIN
        DELETE FROM public.employer_tasks WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.schedule_shifts WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.shift_presets WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.employee_absences WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.calendar_feeds WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    -- 3. Povezave in zahteve zaposlenih
    BEGIN
        DELETE FROM public.employer_connections WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    IF v_workplace_ids IS NOT NULL AND array_length(v_workplace_ids, 1) > 0 THEN
        BEGIN
            DELETE FROM public.workplace_requests WHERE workplace_id = ANY(v_workplace_ids);
        EXCEPTION WHEN undefined_table THEN NULL;
        END;

        -- 4. Delovne ure in viri dohodkov:
        -- Ročne vnose delodajalca (brez pravega user_id ali z manual_employee_id) pobrišemo,
        -- osebne vnose uporabnikov v mobilni aplikaciji pa ohranimo in le odklopimo od izbrisanega sektorja.
        BEGIN
            DELETE FROM public.work_logs
            WHERE workplace_id = ANY(v_workplace_ids)
              AND (user_id IS NULL OR manual_employee_id IS NOT NULL OR is_manual = true);

            UPDATE public.work_logs
            SET workplace_id = NULL
            WHERE workplace_id = ANY(v_workplace_ids)
              AND user_id IS NOT NULL;
        EXCEPTION WHEN undefined_table THEN NULL;
        END;

        BEGIN
            UPDATE public.income_sources
            SET workplace_id = NULL,
                workplace_status = NULL,
                join_code = NULL
            WHERE workplace_id = ANY(v_workplace_ids);
        EXCEPTION WHEN undefined_table THEN NULL;
        END;
    END IF;

    -- 5. Ročni zaposleni, sektorji in profil podjetja
    BEGIN
        DELETE FROM public.employer_manual_employees WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.workplaces WHERE employer_id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    BEGIN
        DELETE FROM public.employer_profiles WHERE id = v_user_id;
    EXCEPTION WHEN undefined_table THEN NULL;
    END;

    -- OPOMBA: auth.users, user_profiles, user_settings in osebni podatki mobilne aplikacije ostanejo NEDOTAKNJENI.
    RETURN jsonb_build_object('success', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_employer_account() TO authenticated;
