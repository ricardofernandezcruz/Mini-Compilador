// Token types
export enum TokenType {
  CANVAS = "CANVAS",
  PEN = "PEN",
  MOVE = "MOVE",
  LINE = "LINE",
  CIRCLE = "CIRCLE",
  TEXT = "TEXT",
  NUMBER = "NUMBER",
  STRING = "STRING",
  IDENTIFIER = "IDENTIFIER",
  EOF = "EOF",
  NEWLINE = "NEWLINE",
}

export interface Token {
  type: TokenType
  value: string
  line: number
  column: number
}

// AST Node types
export interface ASTNode {
  type: string
}

export interface CanvasNode extends ASTNode {
  type: "Canvas"
  width: number
  height: number
}

export interface PenNode extends ASTNode {
  type: "Pen"
  color: string
  thickness: number
}

export interface MoveNode extends ASTNode {
  type: "Move"
  x: number
  y: number
}

export interface LineNode extends ASTNode {
  type: "Line"
  x: number
  y: number
}

export interface CircleNode extends ASTNode {
  type: "Circle"
  x: number
  y: number
  radius: number
}

export interface TextNode extends ASTNode {
  type: "Text"
  x: number
  y: number
  text: string
}

export interface ProgramNode extends ASTNode {
  type: "Program"
  statements: ASTNode[]
}

// Symbol Table
export interface Symbol {
  name: string
  type: string
  value?: any
  line: number
}

export class SymbolTable {
  symbols: { [key: string]: Symbol } = {}

  addSymbol(name: string, type: string, value?: any, line = 0) {
    this.symbols[name] = { name, type, value, line }
  }

  getSymbol(name: string): Symbol | undefined {
    return this.symbols[name]
  }

  hasSymbol(name: string): boolean {
    return name in this.symbols
  }
}

// Lexical Analyzer
export class Lexer {
  private input: string
  private position = 0
  private line = 1
  private column = 1

  constructor(input: string) {
    this.input = input
  }

  private peek(): string {
    if (this.position >= this.input.length) return "\0"
    return this.input[this.position]
  }

  private advance(): string {
    if (this.position >= this.input.length) return "\0"
    const char = this.input[this.position]
    this.position++
    if (char === "\n") {
      this.line++
      this.column = 1
    } else {
      this.column++
    }
    return char
  }

  private skipWhitespace(): void {
    while (this.peek() === " " || this.peek() === "\t" || this.peek() === "\r") {
      this.advance()
    }
  }

  private readNumber(): string {
    let number = ""
    while (this.isDigit(this.peek()) || this.peek() === ".") {
      number += this.advance()
    }
    return number
  }

  private readString(): string {
    let str = ""
    this.advance() // Skip opening quote
    while (this.peek() !== '"' && this.peek() !== "\0") {
      str += this.advance()
    }
    if (this.peek() === '"') {
      this.advance() // Skip closing quote
    }
    return str
  }

  private readIdentifier(): string {
    let identifier = ""
    while (this.isAlphaNumeric(this.peek())) {
      identifier += this.advance()
    }
    return identifier
  }

  private isDigit(char: string): boolean {
    return char >= "0" && char <= "9"
  }

  private isAlpha(char: string): boolean {
    return (char >= "a" && char <= "z") || (char >= "A" && char <= "Z")
  }

  private isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char)
  }

  tokenize(): Token[] {
    const tokens: Token[] = []

    while (this.position < this.input.length) {
      this.skipWhitespace()

      if (this.position >= this.input.length) break

      const char = this.peek()
      const currentLine = this.line
      const currentColumn = this.column

      if (char === "\n") {
        this.advance()
        tokens.push({
          type: TokenType.NEWLINE,
          value: "\n",
          line: currentLine,
          column: currentColumn,
        })
      } else if (this.isDigit(char)) {
        const number = this.readNumber()
        tokens.push({
          type: TokenType.NUMBER,
          value: number,
          line: currentLine,
          column: currentColumn,
        })
      } else if (char === '"') {
        const str = this.readString()
        tokens.push({
          type: TokenType.STRING,
          value: str,
          line: currentLine,
          column: currentColumn,
        })
      } else if (this.isAlpha(char)) {
        const identifier = this.readIdentifier()
        const tokenType = this.getKeywordType(identifier)
        tokens.push({
          type: tokenType,
          value: identifier,
          line: currentLine,
          column: currentColumn,
        })
      } else {
        this.advance() // Skip unknown characters
      }
    }

    tokens.push({
      type: TokenType.EOF,
      value: "",
      line: this.line,
      column: this.column,
    })

    return tokens
  }

  private getKeywordType(identifier: string): TokenType {
    const keywords: { [key: string]: TokenType } = {
      CANVAS: TokenType.CANVAS,
      PEN: TokenType.PEN,
      MOVE: TokenType.MOVE,
      LINE: TokenType.LINE,
      CIRCLE: TokenType.CIRCLE,
      TEXT: TokenType.TEXT,
    }
    return keywords[identifier] || TokenType.IDENTIFIER
  }
}

// Syntax Analyzer (Parser)
export class Parser {
  private tokens: Token[]
  private position = 0

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  private peek(): Token {
    if (this.position >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1] // EOF token
    }
    return this.tokens[this.position]
  }

  private advance(): Token {
    if (this.position < this.tokens.length - 1) {
      this.position++
    }
    return this.tokens[this.position - 1]
  }

  private expect(tokenType: TokenType): Token {
    const token = this.peek()
    if (token.type !== tokenType) {
      throw new Error(`Expected ${tokenType}, got ${token.type} at line ${token.line}`)
    }
    return this.advance()
  }

  private skipNewlines(): void {
    while (this.peek().type === TokenType.NEWLINE) {
      this.advance()
    }
  }

  parse(): ProgramNode {
    const statements: ASTNode[] = []

    this.skipNewlines()

    while (this.peek().type !== TokenType.EOF) {
      const statement = this.parseStatement()
      if (statement) {
        statements.push(statement)
      }
      this.skipNewlines()
    }

    return {
      type: "Program",
      statements,
    }
  }

  private parseStatement(): ASTNode | null {
    const token = this.peek()

    switch (token.type) {
      case TokenType.CANVAS:
        return this.parseCanvas()
      case TokenType.PEN:
        return this.parsePen()
      case TokenType.MOVE:
        return this.parseMove()
      case TokenType.LINE:
        return this.parseLine()
      case TokenType.CIRCLE:
        return this.parseCircle()
      case TokenType.TEXT:
        return this.parseText()
      default:
        throw new Error(`Unexpected token ${token.type} at line ${token.line}`)
    }
  }

  private parseCanvas(): CanvasNode {
    this.expect(TokenType.CANVAS)
    const width = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const height = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    return { type: "Canvas", width, height }
  }

  private parsePen(): PenNode {
    this.expect(TokenType.PEN)
    const color = this.expect(TokenType.IDENTIFIER).value
    const thickness = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    return { type: "Pen", color, thickness }
  }

  private parseMove(): MoveNode {
    this.expect(TokenType.MOVE)
    const x = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const y = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    return { type: "Move", x, y }
  }

  private parseLine(): LineNode {
    this.expect(TokenType.LINE)
    const x = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const y = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    return { type: "Line", x, y }
  }

  private parseCircle(): CircleNode {
    this.expect(TokenType.CIRCLE)
    const x = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const y = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const radius = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    return { type: "Circle", x, y, radius }
  }

  private parseText(): TextNode {
    this.expect(TokenType.TEXT)
    const x = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const y = Number.parseFloat(this.expect(TokenType.NUMBER).value)
    const text = this.expect(TokenType.STRING).value
    return { type: "Text", x, y, text }
  }
}

// Semantic Analyzer
export interface SemanticInfo {
  errors: string[]
  warnings: string[]
  canvasSet: boolean
}

export class SemanticAnalyzer {
  private symbolTable: SymbolTable
  private semanticInfo: SemanticInfo

  constructor(symbolTable: SymbolTable) {
    this.symbolTable = symbolTable
    this.semanticInfo = {
      errors: [],
      warnings: [],
      canvasSet: false,
    }
  }

  analyze(ast: ProgramNode): SemanticInfo {
    this.semanticInfo = {
      errors: [],
      warnings: [],
      canvasSet: false,
    }

    for (const statement of ast.statements) {
      this.analyzeStatement(statement)
    }

    if (!this.semanticInfo.canvasSet) {
      this.semanticInfo.warnings.push("No canvas size specified, using default 400x300")
    }

    return this.semanticInfo
  }

  private analyzeStatement(node: ASTNode): void {
    switch (node.type) {
      case "Canvas":
        const canvasNode = node as CanvasNode
        if (this.semanticInfo.canvasSet) {
          this.semanticInfo.warnings.push("Canvas size redefined")
        }
        this.semanticInfo.canvasSet = true
        this.symbolTable.addSymbol("canvas_width", "number", canvasNode.width)
        this.symbolTable.addSymbol("canvas_height", "number", canvasNode.height)
        break
      case "Pen":
        const penNode = node as PenNode
        this.symbolTable.addSymbol("current_pen_color", "string", penNode.color)
        this.symbolTable.addSymbol("current_pen_thickness", "number", penNode.thickness)
        break
      case "Move":
        const moveNode = node as MoveNode
        this.symbolTable.addSymbol("current_x", "number", moveNode.x)
        this.symbolTable.addSymbol("current_y", "number", moveNode.y)
        break
      case "Line":
        if (!this.symbolTable.hasSymbol("current_x") || !this.symbolTable.hasSymbol("current_y")) {
          this.semanticInfo.warnings.push("Drawing line without initial position, assuming (0,0)")
        }
        const lineNode = node as LineNode
        this.symbolTable.addSymbol("current_x", "number", lineNode.x)
        this.symbolTable.addSymbol("current_y", "number", lineNode.y)
        break
    }
  }
}

// Code Generator
export class CodeGenerator {
  private symbolTable: SymbolTable

  constructor(symbolTable: SymbolTable) {
    this.symbolTable = symbolTable
  }

  generate(ast: ProgramNode): string {
    let svg = ""
    let currentX = 0
    let currentY = 0
    let currentColor = "black"
    let currentThickness = 1
    let canvasWidth = 400
    let canvasHeight = 300

    // Get canvas dimensions if set
    if (this.symbolTable.hasSymbol("canvas_width")) {
      canvasWidth = this.symbolTable.getSymbol("canvas_width")!.value
    }
    if (this.symbolTable.hasSymbol("canvas_height")) {
      canvasHeight = this.symbolTable.getSymbol("canvas_height")!.value
    }

    svg += `<svg width="${canvasWidth}" height="${canvasHeight}" xmlns="http://www.w3.org/2000/svg">\n`
    svg += `  <rect width="100%" height="100%" fill="white"/>\n`

    for (const statement of ast.statements) {
      switch (statement.type) {
        case "Canvas":
          // Already handled above
          break
        case "Pen":
          const penNode = statement as PenNode
          currentColor = penNode.color
          currentThickness = penNode.thickness
          break
        case "Move":
          const moveNode = statement as MoveNode
          currentX = moveNode.x
          currentY = moveNode.y
          break
        case "Line":
          const lineNode = statement as LineNode
          svg += `  <line x1="${currentX}" y1="${currentY}" x2="${lineNode.x}" y2="${lineNode.y}" stroke="${currentColor}" stroke-width="${currentThickness}"/>\n`
          currentX = lineNode.x
          currentY = lineNode.y
          break
        case "Circle":
          const circleNode = statement as CircleNode
          svg += `  <circle cx="${circleNode.x}" cy="${circleNode.y}" r="${circleNode.radius}" stroke="${currentColor}" stroke-width="${currentThickness}" fill="none"/>\n`
          break
        case "Text":
          const textNode = statement as TextNode
          svg += `  <text x="${textNode.x}" y="${textNode.y}" fill="${currentColor}" font-family="Arial" font-size="16">${textNode.text}</text>\n`
          break
      }
    }

    svg += "</svg>"
    return svg
  }
}

// Main Compiler Class
export class Compiler {
  compile(sourceCode: string) {
    // 1. Lexical Analysis
    const lexer = new Lexer(sourceCode)
    const tokens = lexer.tokenize()

    // 2. Syntax Analysis
    const parser = new Parser(tokens)
    const ast = parser.parse()

    // 3. Symbol Table Generation
    const symbolTable = new SymbolTable()

    // 4. Semantic Analysis
    const semanticAnalyzer = new SemanticAnalyzer(symbolTable)
    const semanticInfo = semanticAnalyzer.analyze(ast)

    if (semanticInfo.errors.length > 0) {
      throw new Error(`Semantic errors: ${semanticInfo.errors.join(", ")}`)
    }

    // 5. Code Generation
    const codeGenerator = new CodeGenerator(symbolTable)
    const svg = codeGenerator.generate(ast)

    return {
      tokens,
      ast,
      symbolTable,
      semanticInfo,
      svg,
    }
  }
}
