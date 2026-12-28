import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected display error.' };
  }

  componentDidCatch(error) {
    // Keep silent in prod, helpful fallback UI avoids blank white page
    console.error('UI ErrorBoundary caught:', error);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onReset) this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="border border-black bg-white p-10">
            <p className="label-micro">Display Recovery</p>
            <h2 className="mt-2 text-xl font-extrabold uppercase tracking-tight text-black">
              Something went wrong
            </h2>
            <p className="mt-2 text-xs text-[#525252]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="btn-primary mt-6"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
