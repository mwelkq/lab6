-- Скрипт ініціалізації бази даних.
-- Виконується образом postgres ОДИН РАЗ — під час першого запуску,
-- коли том із даними (pgdata) ще порожній.

CREATE TABLE IF NOT EXISTS links (
    -- Внутрішній ідентифікатор; назовні не показується
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Короткий код: латинські літери, цифри, "_" і "-", від 3 до 32 символів.
    -- UNIQUE гарантує унікальність навіть при одночасних запитах.
    code        VARCHAR(32) NOT NULL UNIQUE
                CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),

    -- Оригінальна (довга) адреса
    url         TEXT NOT NULL
                CHECK (char_length(url) BETWEEN 1 AND 2048),

    -- Лічильник переходів; змінюється лише сервером
    clicks      INTEGER NOT NULL DEFAULT 0
                CHECK (clicks >= 0),

    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Перелік посилань сортується від нових до старих
CREATE INDEX IF NOT EXISTS links_created_at_idx ON links (created_at DESC);
