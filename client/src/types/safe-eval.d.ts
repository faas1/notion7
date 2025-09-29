declare module 'safe-eval' {
  function safeEval(code: string, context?: any): any;
  export = safeEval;
}