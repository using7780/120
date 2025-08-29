# CV Manager Pro

## Overview

CV Manager Pro is a full-stack web application for managing and processing CV/resume files. The system allows users to upload PDF and DOCX files, automatically extract information using text parsing, and manage a database of CVs with search and filtering capabilities. Built with a modern React frontend and Express backend, the application provides a comprehensive solution for CV management with features like automated data extraction, statistical analytics, and manual CV creation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful API structure with organized route handlers
- **File Processing**: Multer for file uploads with support for PDF (pdf-parse) and DOCX (mammoth) parsing
- **Data Storage**: In-memory storage implementation with interface for easy database migration
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Design
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Structured CV data model with support for complex fields (skills arrays, work experience objects)
- **Migrations**: Drizzle Kit for database schema management
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment

### Authentication & Security
- **File Validation**: Strict MIME type checking for uploaded files (PDF/DOCX only)
- **File Size Limits**: 10MB upload limit to prevent abuse
- **Input Sanitization**: Zod schema validation for all API inputs
- **CORS**: Configured for secure cross-origin requests

### Document Processing Pipeline
- **Text Extraction**: Automated parsing of PDF and DOCX files to extract raw text
- **Information Extraction**: Pattern matching for emails, phone numbers, and skills detection
- **Data Normalization**: Structured conversion of extracted data into standardized CV format
- **Processing Status**: Tracking system for upload and processing states (processed, processing, failed)

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless connection for cloud database
- **drizzle-orm & drizzle-kit**: Type-safe ORM and migration tools
- **express**: Web application framework for Node.js
- **multer**: Middleware for handling multipart/form-data file uploads

### Document Processing
- **pdf-parse**: PDF text extraction library
- **mammoth**: DOCX document parsing library
- **connect-pg-simple**: PostgreSQL session store (prepared for session management)

### Frontend UI Libraries
- **@radix-ui/***: Headless UI primitives for accessible components
- **@tanstack/react-query**: Server state management and caching
- **@hookform/resolvers**: React Hook Form integration with validation libraries
- **class-variance-authority**: Utility for creating variant-based component APIs
- **cmdk**: Command palette component
- **date-fns**: Date manipulation and formatting utilities
- **embla-carousel-react**: Carousel component for image galleries

### Development Tools
- **vite**: Build tool and development server
- **tsx**: TypeScript execution for development
- **tailwindcss**: Utility-first CSS framework
- **@replit/vite-plugin-***: Replit-specific development plugins

### Validation & Type Safety
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation
- **typescript**: Static type checking and enhanced developer experience