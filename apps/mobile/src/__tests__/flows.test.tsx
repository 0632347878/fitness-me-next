import {
  act,
  fireEvent,
  screen,
  waitFor,
} from "expo-router/testing-library";

import {
  mockApi,
  offline,
  renderApp,
  resetApp,
  seedOnboarded,
  seedTokens,
  storedTokens,
  tokens,
  user,
} from "../test/helpers";

afterEach(() => {
  resetApp();
  jest.useRealTimers();
});

// react-hook-form validates asynchronously after each change, so flush it.
const typeInto = (label: string, value: string) =>
  act(async () => {
    fireEvent.changeText(screen.getByLabelText(label), value);
  });

const press = async (text: string | RegExp) => {
  await act(async () => {
    fireEvent.press(await screen.findByText(text));
  });
};

const tab = (name: string) => screen.getByRole("button", { name });

async function expectLogin() {
  await waitFor(() => expect(screen).toHavePathname("/login"));
  expect(await screen.findByText("Welcome back")).toBeTruthy();
}

async function expectDashboard() {
  await waitFor(() => expect(screen).toHavePathname("/dashboard"));
  expect(await screen.findByRole("button", { name: "Home" })).toBeTruthy();
}

describe("cold start", () => {
  it("without tokens opens the login screen", async () => {
    const api = mockApi({});
    renderApp();
    await expectLogin();
    expect(screen.getByText("Log in to continue your streak")).toBeTruthy();
    expect(api.calls).toHaveLength(0);
  });

  it("with a stored token opens the dashboard", async () => {
    seedTokens();
    const api = mockApi({ "GET /auth/me": { body: user } });
    renderApp();
    await expectDashboard();
    await waitFor(() => expect(api.count("GET /auth/me")).toBe(1));
  });

  it("with only a refresh token still opens the dashboard", async () => {
    const store = (globalThis as unknown as { __secureStore: Map<string, string> })
      .__secureStore;
    store.set("refreshToken", tokens.refreshToken);
    mockApi({
      "GET /auth/me": { body: user },
    });
    renderApp();
    await expectDashboard();
  });

  it("with a stored token stays on the dashboard when /auth/me fails (offline)", async () => {
    seedTokens();
    seedOnboarded();
    const api = mockApi({ "GET /users/me/profile": offline }); // a dead network
    renderApp();
    await expectDashboard();
    await waitFor(() => expect(api.count("GET /auth/me")).toBe(1));
    expect(screen).toHavePathname("/dashboard");
    expect(storedTokens().accessToken).toBe(tokens.accessToken);
  });

  it("with a stored token stays on the dashboard when /auth/me returns 500", async () => {
    seedTokens();
    mockApi({ "GET /auth/me": { status: 500, body: { message: "boom" } } });
    renderApp();
    await expectDashboard();
    expect(screen).toHavePathname("/dashboard");
  });
});

describe("login", () => {
  it("shows validation errors on an empty submit and sends nothing", async () => {
    const api = mockApi({});
    renderApp();
    await expectLogin();
    await press("LOG IN");
    expect(await screen.findByText("Invalid email address")).toBeTruthy();
    expect(screen.getByText("Password is required")).toBeTruthy();
    expect(api.calls).toHaveLength(0);
  });

  it("shows the server banner on wrong credentials", async () => {
    const api = mockApi({
      "POST /auth/login": {
        status: 401,
        body: { message: "Invalid credentials" },
      },
    });
    renderApp();
    await expectLogin();
    await typeInto("Email", "denys@example.com");
    await typeInto("Password", "wrong-password");
    await press("LOG IN");
    expect(await screen.findByText("Invalid credentials")).toBeTruthy();
    expect(screen).toHavePathname("/login");
    expect(api.count("POST /auth/login")).toBe(1);
    expect(storedTokens().accessToken).toBeNull();
  });

  it("falls back to generic copy when the network is down", async () => {
    mockApi({});
    renderApp();
    await expectLogin();
    await typeInto("Email", "denys@example.com");
    await typeInto("Password", "password123");
    await press("LOG IN");
    expect(await screen.findByText(/Login failed/)).toBeTruthy();
    expect(screen).toHavePathname("/login");
  });

  it("stores tokens and lands on the dashboard on success", async () => {
    const api = mockApi({ "POST /auth/login": { body: tokens } });
    renderApp();
    await expectLogin();
    await typeInto("Email", "denys@example.com");
    await typeInto("Password", "password123");
    await press("LOG IN");
    await expectDashboard();
    expect(storedTokens()).toEqual({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
    expect(api.calls[0].body).toEqual({
      email: "denys@example.com",
      password: "password123",
    });
  });

  it("sends one request when submit is pressed twice while pending", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const api = mockApi({
      "POST /auth/login": async () => {
        await gate;
        return { body: tokens };
      },
    });
    renderApp();
    await expectLogin();
    await typeInto("Email", "denys@example.com");
    await typeInto("Password", "password123");
    await press("LOG IN");
    await waitFor(() => expect(api.count("POST /auth/login")).toBe(1));
    // Pending: the button shows its loading label and the keyboard "go" key
    // must not start a second request either.
    await act(async () => {
      fireEvent.press(screen.getByText("SIGNING IN…"));
      fireEvent(screen.getByLabelText("Password"), "submitEditing");
    });
    expect(api.count("POST /auth/login")).toBe(1);
    await act(async () => {
      release();
    });
    await expectDashboard();
    expect(api.count("POST /auth/login")).toBe(1);
  });

  it("links to register and back", async () => {
    mockApi({});
    renderApp();
    await expectLogin();
    await press("Sign up");
    await waitFor(() => expect(screen).toHavePathname("/register"));
    expect(await screen.findByText("Create account")).toBeTruthy();
    await press("Sign in");
    await expectLogin();
  });
});

describe("register", () => {
  async function openRegister() {
    renderApp("/register");
    await waitFor(() => expect(screen).toHavePathname("/register"));
    expect(await screen.findByText("Step 1 of 2")).toBeTruthy();
  }

  async function toStep2() {
    await typeInto("Email", "new@example.com");
    await press("CONTINUE →");
    expect(await screen.findByText("Step 2 of 2")).toBeTruthy();
  }

  it("advances to step 2 with an empty (optional) name and a valid email", async () => {
    mockApi({});
    await openRegister();
    await toStep2();
    expect(screen.getByText("Set password")).toBeTruthy();
  });

  it("blocks step 2 with an invalid email", async () => {
    mockApi({});
    await openRegister();
    await typeInto("Email", "nope");
    await press("CONTINUE →");
    expect(await screen.findByText("Invalid email address")).toBeTruthy();
    expect(screen.getByText("Step 1 of 2")).toBeTruthy();
  });

  it("rejects a one-letter name", async () => {
    mockApi({});
    await openRegister();
    await typeInto("Full name (optional)", "D");
    await typeInto("Email", "new@example.com");
    await press("CONTINUE →");
    expect(
      await screen.findByText("Name must be at least 2 characters"),
    ).toBeTruthy();
  });

  it("goes back from step 2 to step 1", async () => {
    mockApi({});
    await openRegister();
    await toStep2();
    await act(async () => {
      fireEvent.press(screen.getAllByLabelText("Back")[0]);
    });
    expect(await screen.findByText("Step 1 of 2")).toBeTruthy();
  });

  it("shows 'Passwords do not match'", async () => {
    const api = mockApi({});
    await openRegister();
    await toStep2();
    await typeInto("Password", "password123");
    await typeInto("Confirm password", "password124");
    await press("CREATE ACCOUNT");
    expect(await screen.findByText("Passwords do not match")).toBeTruthy();
    expect(api.calls).toHaveLength(0);
  });

  it("shows the banner on 409 (email already in use)", async () => {
    mockApi({
      "POST /auth/register": {
        status: 409,
        body: { message: "Email already in use" },
      },
    });
    await openRegister();
    await toStep2();
    await typeInto("Password", "password123");
    await typeInto("Confirm password", "password123");
    await press("CREATE ACCOUNT");
    expect(await screen.findByText("Email already in use")).toBeTruthy();
    expect(screen).toHavePathname("/register");
  });

  it("registers, lands on the dashboard and omits an empty name", async () => {
    const api = mockApi({ "POST /auth/register": { body: tokens } });
    await openRegister();
    await toStep2();
    await typeInto("Password", "password123");
    await typeInto("Confirm password", "password123");
    await press("CREATE ACCOUNT");
    await expectDashboard();
    const body = api.calls.find((c) => c.url === "/auth/register")?.body;
    expect(body).toEqual({ email: "new@example.com", password: "password123" });
    expect(body).not.toHaveProperty("name");
    expect(body).not.toHaveProperty("confirmPassword");
    expect(storedTokens().accessToken).toBe(tokens.accessToken);
  });

  it("sends the name when provided", async () => {
    const api = mockApi({ "POST /auth/register": { body: tokens } });
    await openRegister();
    await typeInto("Full name (optional)", "Denys V");
    await toStep2();
    await typeInto("Password", "password123");
    await typeInto("Confirm password", "password123");
    await press("CREATE ACCOUNT");
    await expectDashboard();
    expect(api.calls.find((c) => c.url === "/auth/register")?.body).toMatchObject(
      { name: "Denys V" },
    );
  });

  it("links to login", async () => {
    mockApi({});
    await openRegister();
    await press("Sign in");
    await expectLogin();
  });
});

describe("signed-in shell", () => {
  async function openShell() {
    seedTokens();
    const api = mockApi({
      "GET /auth/me": { body: user },
      "POST /auth/logout": { status: 204 },
    });
    renderApp();
    await expectDashboard();
    return api;
  }

  it("shows five tabs plus Account", async () => {
    await openShell();
    for (const name of [
      "Home",
      "Workouts",
      "Programs",
      "Exercises",
      "Metrics",
    ]) {
      expect(tab(name)).toBeTruthy();
    }
    expect(screen.getAllByLabelText("Account").length).toBeGreaterThan(0);
  });

  it.each([
    ["Workouts", "/workouts", "Workouts", 2],
    ["Programs", "/programs", "Training Programs", 1],
    ["Exercises", "/exercises", "Exercises", 2],
    ["Metrics", "/metrics", "Body metrics", 1],
    ["Home", "/dashboard", "Hey, Denys 👋", 1],
  ])("tab %s opens %s and renders its title", async (name, path, title, count) => {
    await openShell();
    await act(async () => {
      fireEvent.press(tab(name));
    });
    await waitFor(() => expect(screen).toHavePathname(path));
    // 2 where the tab label has the same text as the title.
    await waitFor(() =>
      expect(screen.queryAllByText(title).length).toBeGreaterThanOrEqual(count),
    );
  });

  async function openAccount() {
    const accountButtons = screen.getAllByLabelText("Account");
    await act(async () => {
      // The tab bar button is rendered last.
      fireEvent.press(accountButtons[accountButtons.length - 1]);
    });
    expect(await screen.findByText("Language")).toBeTruthy();
    expect(screen.getByText("Appearance")).toBeTruthy();
  }

  it("opens the Account sheet and closes it", async () => {
    await openShell();
    await openAccount();
    await act(async () => {
      fireEvent.press(screen.getByLabelText("Close"));
    });
    await waitFor(() => expect(screen.queryByText("Language")).toBeNull());
  });

  it("switches the language to RU and relabels the tabs", async () => {
    await openShell();
    await openAccount();
    await act(async () => {
      fireEvent.press(screen.getByText("RU"));
    });
    expect(await screen.findByText("Язык")).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByLabelText("Close"));
    });
    for (const name of ["Главная", "Тренировки", "Программы", "Упражнения", "Метрики"]) {
      expect(await screen.findByRole("button", { name })).toBeTruthy();
    }
  });

  it("toggles the theme without crashing", async () => {
    await openShell();
    await openAccount();
    await act(async () => {
      fireEvent.press(screen.getByText("Light"));
    });
    expect(screen.getByText("Light")).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByText("Dark"));
    });
    expect(screen.getByText("Dark")).toBeTruthy();
    expect(screen).toHavePathname("/dashboard");
  });

  it("logs out: clears tokens, calls the server and returns to login", async () => {
    const api = await openShell();
    await openAccount();
    await act(async () => {
      fireEvent.press(screen.getByText("Log out"));
    });
    await expectLogin();
    expect(storedTokens()).toEqual({ accessToken: null, refreshToken: null });
    await waitFor(() => expect(api.count("POST /auth/logout")).toBe(1));
    expect(
      api.calls.find((c) => c.url === "/auth/logout")?.headers.Authorization,
    ).toBe(`Bearer ${tokens.accessToken}`);
  });

  it("logout still works when the server call fails", async () => {
    seedTokens();
    mockApi({ "GET /auth/me": { body: user } }); // logout rejects (offline)
    renderApp();
    await expectDashboard();
    await openAccount();
    await act(async () => {
      fireEvent.press(screen.getByText("Log out"));
    });
    await expectLogin();
    expect(storedTokens().accessToken).toBeNull();
  });
});

describe("unauthorized", () => {
  it("returns to login when /auth/me and refresh both answer 401", async () => {
    seedTokens();
    const api = mockApi({
      "GET /auth/me": { status: 401, body: { message: "Unauthorized" } },
      "POST /auth/refresh": { status: 401, body: { message: "Unauthorized" } },
    });
    renderApp();
    await expectLogin();
    expect(api.count("POST /auth/refresh")).toBe(1);
    expect(storedTokens()).toEqual({ accessToken: null, refreshToken: null });
  });

  it("refreshes the token and stays signed in when refresh succeeds", async () => {
    seedTokens();
    let meCalls = 0;
    const api = mockApi({
      "GET /auth/me": () => {
        meCalls += 1;
        return meCalls === 1
          ? { status: 401, body: { message: "Unauthorized" } }
          : { body: user };
      },
      "POST /auth/refresh": {
        body: { ...tokens, accessToken: "access-2", refreshToken: "refresh-2" },
      },
    });
    renderApp();
    await expectDashboard();
    await waitFor(() => expect(api.count("GET /auth/me")).toBe(2));
    expect(storedTokens().accessToken).toBe("access-2");
    expect(screen).toHavePathname("/dashboard");
  });
});

describe("dev kit", () => {
  it("renders every primitive without crashing", async () => {
    mockApi({});
    renderApp("/dev/kit");
    await waitFor(() => expect(screen).toHavePathname("/dev/kit"));
    for (const title of [
      "Theme",
      "Icons (16)",
      "FmBtn variants x sizes",
      "FmBadge",
      "AppHeader",
      "FmPageLoader (120px box)",
      "FmEmpty",
      "ScreenLayout + states (slice 3)",
      "FmText weights",
      "Auth primitives (always dark)",
    ]) {
      expect(await screen.findByText(title)).toBeTruthy();
    }
  });
});
