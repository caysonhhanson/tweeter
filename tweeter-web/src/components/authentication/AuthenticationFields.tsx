interface AuthenticationFieldsProps {
  onEnterKey: () => void;
  checkSubmitButtonStatus: () => boolean;
  alias: string;
  password: string;
  setAlias: (alias: string) => void;
  setPassword: (password: string) => void;
}

const AuthenticationFields = ({ 
  onEnterKey, 
  checkSubmitButtonStatus,
  alias,
  password,
  setAlias,
  setPassword 
}: AuthenticationFieldsProps) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !checkSubmitButtonStatus()) {
      onEnterKey();
    }
  };

  return (
    <>
      <div className="form-floating">
        <input
          type="text"
          className="form-control"
          size={50}
          id="aliasInput"
          aria-label="alias"
          placeholder="name@example.com"
          value={alias}
          onKeyDown={handleKeyDown}
          onChange={(event) => setAlias(event.target.value)}
        />
        <label htmlFor="aliasInput">Alias</label>
      </div>
      <div className="form-floating mb-3">
        <input
          type="password"
          className="form-control bottom"
          id="passwordInput"
          aria-label="password"
          placeholder="Password"
          value={password}
          onKeyDown={handleKeyDown}
          onChange={(event) => setPassword(event.target.value)}
        />
        <label htmlFor="passwordInput">Password</label>
      </div>
    </>
  );
};

export default AuthenticationFields;
