import React from 'react';

type Props = { children: React.ReactNode };
interface State { hasError: boolean; }

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(_: any) {
    return { hasError: true };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '2rem',
          textAlign: 'center',
          color: '#b91c1c',
          fontFamily: 'system-ui, sans-serif',
        }}>
          <h2>Something went wrong.</h2>
          <p>Refresh the page or check the console for details.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
