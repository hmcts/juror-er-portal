const mockEnable = jest.fn();

jest.mock('../../main/modules/appinsights', () => ({
  AppInsights: jest.fn(() => ({ enable: mockEnable })),
}));

describe('instrumentation', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test('enables Application Insights when loaded', () => {
    jest.isolateModules(() => {
      require('../../main/instrumentation');
    });

    expect(mockEnable).toHaveBeenCalledTimes(1);
  });
});
